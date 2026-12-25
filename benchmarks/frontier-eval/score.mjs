import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const SPLITS = new Set(["development", "validation", "holdout"]);

export function normalizeAnswer(value) {
  return String(value ?? "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map(line => line.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n+/g, "\n")
    .trim();
}

function parseJsonl(text, label) {
  return String(text).split(/\r?\n/).filter(line => line.trim()).map((line, index) => {
    try { return JSON.parse(line); }
    catch { throw new Error(`Invalid JSON in ${label} on line ${index + 1}.`); }
  });
}

export function evaluateResults({ tasks, results, allowHoldout = false }) {
  if (!Array.isArray(tasks) || !Array.isArray(results)) throw new TypeError("tasks and results must be arrays.");
  const taskMap = new Map();
  for (const task of tasks) {
    if (!task || typeof task.id !== "string" || !task.id || typeof task.expected !== "string") {
      throw new TypeError("Every scored task needs an id and a string expected answer.");
    }
    const split = task.split ?? "development";
    if (!SPLITS.has(split)) throw new TypeError(`Task ${task.id} has an unsupported split.`);
    if (split === "holdout" && !allowHoldout) throw new Error(`Holdout task ${task.id} requires allowHoldout=true.`);
    if (taskMap.has(task.id)) throw new Error(`Duplicate task id: ${task.id}`);
    taskMap.set(task.id, { ...task, split });
  }

  const resultMap = new Map();
  for (const result of results) {
    if (!result || typeof result.task_id !== "string") throw new TypeError("Every result needs task_id.");
    if (!taskMap.has(result.task_id)) throw new Error(`Unknown result task id: ${result.task_id}`);
    if (resultMap.has(result.task_id)) throw new Error(`Duplicate result task id: ${result.task_id}`);
    resultMap.set(result.task_id, result);
  }

  const rows = [...taskMap.values()].map(task => {
    const result = resultMap.get(task.id);
    const completed = result?.status === "completed" && typeof result.output === "string";
    const correct = completed && normalizeAnswer(result.output) === normalizeAnswer(task.expected);
    return {
      task_id: task.id,
      domain: task.domain,
      split: task.split,
      status: result?.status || "missing",
      correct,
      latency_ms: Number.isFinite(result?.latency_ms) ? result.latency_ms : null
    };
  });

  const summarise = selected => {
    const correct = selected.filter(row => row.correct).length;
    const count = selected.length;
    return { task_count: count, correct_count: correct, incorrect_or_missing_count: count - correct, exact_match_accuracy: count ? correct / count : null };
  };
  const domains = {};
  for (const domain of [...new Set(rows.map(row => row.domain))].sort()) {
    domains[domain] = summarise(rows.filter(row => row.domain === domain));
  }
  const splits = {};
  for (const split of [...new Set(rows.map(row => row.split))].sort()) {
    splits[split] = summarise(rows.filter(row => row.split === split));
  }
  return {
    schema_version: "1.0",
    scoring_method: "normalized_exact_match",
    task_count: rows.length,
    result_count: resultMap.size,
    missing_result_count: rows.filter(row => row.status === "missing").length,
    overall: summarise(rows),
    by_domain: domains,
    by_split: splits,
    task_results: rows,
    limitations: [
      "This starter set is small, public and hand-authored; it is not a validated frontier benchmark.",
      "Exact-match scoring does not assess explanation quality, proof validity, calibration or partial credit.",
      "Public tasks and answer keys are unsuitable as a secret holdout set.",
      "A score on this set cannot establish general intelligence or parity with another system."
    ]
  };
}

async function main() {
  const args = process.argv.slice(2);
  const value = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
  const tasksPath = value("--tasks"), resultsPath = value("--results"), outPath = value("--out");
  const allowHoldout = args.includes("--allow-holdout");
  if (!tasksPath || !resultsPath || !outPath) throw new Error("Usage: node benchmarks/frontier-eval/score.mjs --tasks FILE --results FILE --out FILE [--allow-holdout]");
  const [taskText, resultText] = await Promise.all([readFile(resolve(tasksPath), "utf8"), readFile(resolve(resultsPath), "utf8")]);
  const report = evaluateResults({ tasks: parseJsonl(taskText, "tasks"), results: parseJsonl(resultText, "results"), allowHoldout });
  const destination = resolve(outPath);
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, JSON.stringify(report, null, 2) + "\n", "utf8");
  process.stdout.write(`Scored ${report.result_count}/${report.task_count} tasks. Exact-match accuracy: ${report.overall.exact_match_accuracy ?? "n/a"}. Report: ${destination}\n`);
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch(error => { process.stderr.write(error.message + "\n"); process.exitCode = 1; });
}
