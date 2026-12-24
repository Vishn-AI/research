#!/usr/bin/env node
import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { performance } from "node:perf_hooks";

const SPLITS = new Set(["development", "validation", "holdout"]);
const sha256 = (value) => createHash("sha256").update(value).digest("hex");

export function validateTask(task) {
  if (!task || typeof task !== "object" || Array.isArray(task)) {
    throw new TypeError("Each task must be a JSON object.");
  }
  if (typeof task.id !== "string" || !/^[a-zA-Z0-9._-]{1,128}$/.test(task.id)) {
    throw new TypeError("Task id must be a stable 1–128 character identifier.");
  }
  if (typeof task.domain !== "string" || !task.domain.trim()) {
    throw new TypeError(`Task ${task.id} requires a domain.`);
  }
  if (typeof task.prompt !== "string" || !task.prompt.trim()) {
    throw new TypeError(`Task ${task.id} requires a non-empty prompt.`);
  }
  const split = task.split ?? "development";
  if (!SPLITS.has(split)) {
    throw new TypeError(`Task ${task.id} has an unsupported split.`);
  }
  return { id: task.id, domain: task.domain.trim(), split, prompt: task.prompt };
}

export async function runBenchmark({
  tasks,
  adapter,
  modelId,
  runId,
  allowHoldout = false,
  timeoutMs = 60_000,
  now = () => new Date()
}) {
  if (!Array.isArray(tasks)) throw new TypeError("tasks must be an array.");
  if (typeof adapter !== "function") throw new TypeError("adapter must be an async function.");
  if (typeof modelId !== "string" || !modelId.trim()) throw new TypeError("modelId is required.");
  if (typeof runId !== "string" || !runId.trim()) throw new TypeError("runId is required.");
  if (!Number.isFinite(timeoutMs) || timeoutMs < 1) throw new TypeError("timeoutMs must be positive.");

  const validated = tasks.map(validateTask);
  const ids = new Set();
  for (const task of validated) {
    if (ids.has(task.id)) throw new TypeError(`Duplicate task id: ${task.id}`);
    ids.add(task.id);
    if (task.split === "holdout" && !allowHoldout) {
      throw new Error(`Holdout task ${task.id} requires allowHoldout=true.`);
    }
  }

  const results = [];
  for (const task of validated) {
    const controller = new AbortController();
    const started = performance.now();
    let timer;
    let record;
    try {
      const timeout = new Promise((_, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          const error = new Error(`Adapter exceeded ${timeoutMs} ms.`);
          error.code = "ADAPTER_TIMEOUT";
          reject(error);
        }, timeoutMs);
      });
      const response = await Promise.race([
        Promise.resolve().then(() => adapter({ task, signal: controller.signal })),
        timeout
      ]);
      const text = typeof response === "string" ? response : response?.text;
      if (typeof text !== "string") {
        const error = new Error("Adapter response must be a string or an object with a text string.");
        error.code = "INVALID_ADAPTER_RESPONSE";
        throw error;
      }
      record = {
        schema_version: "1.0",
        run_id: runId,
        model_id: modelId,
        task_id: task.id,
        domain: task.domain,
        split: task.split,
        status: "completed",
        input_sha256: sha256(task.prompt),
        output: text,
        output_sha256: sha256(text),
        latency_ms: Math.round((performance.now() - started) * 100) / 100,
        observed_at: now().toISOString()
      };
    } catch (error) {
      record = {
        schema_version: "1.0",
        run_id: runId,
        model_id: modelId,
        task_id: task.id,
        domain: task.domain,
        split: task.split,
        status: "failed",
        input_sha256: sha256(task.prompt),
        output: null,
        output_sha256: null,
        error_code: error?.code || "ADAPTER_ERROR",
        error_message: String(error?.message || "Unknown adapter failure").slice(0, 500),
        latency_ms: Math.round((performance.now() - started) * 100) / 100,
        observed_at: now().toISOString()
      };
    } finally {
      if (timer) clearTimeout(timer);
    }
    results.push(record);
  }
  return results;
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const item = argv[i];
    if (item === "--allow-holdout") args.allowHoldout = true;
    else if (item.startsWith("--") && argv[i + 1] && !argv[i + 1].startsWith("--")) {
      args[item.slice(2)] = argv[++i];
    } else {
      throw new Error(`Unknown or incomplete argument: ${item}`);
    }
  }
  for (const key of ["tasks", "adapter", "model", "out"]) {
    if (!args[key]) throw new Error(`Missing --${key}. See benchmarks/frontier-eval/README.md.`);
  }
  return args;
}

async function readJsonl(path) {
  const raw = await readFile(path, "utf8");
  return raw.split(/\r?\n/).filter((line) => line.trim()).map((line, index) => {
    try { return JSON.parse(line); }
    catch { throw new Error(`Invalid JSON on line ${index + 1} of ${path}.`); }
  });
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const tasks = await readJsonl(resolve(args.tasks));
  const adapterUrl = pathToFileURL(resolve(args.adapter)).href;
  const module = await import(adapterUrl);
  const adapter = module.default || module.generate;
  const results = await runBenchmark({
    tasks,
    adapter,
    modelId: args.model,
    runId: args.run || `run-${Date.now()}`,
    allowHoldout: Boolean(args.allowHoldout),
    timeoutMs: Number(args.timeout || 60_000)
  });
  const output = results.map((item) => JSON.stringify(item)).join("\n") + (results.length ? "\n" : "");
  const destination = resolve(args.out);
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, output, "utf8");
  const completed = results.filter((item) => item.status === "completed").length;
  process.stdout.write(`Recorded ${results.length} tasks: ${completed} completed, ${results.length - completed} failed. Results: ${destination}\n`);
  if (completed !== results.length) process.exitCode = 2;
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  });
}
