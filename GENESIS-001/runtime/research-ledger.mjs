import { createHash, randomUUID } from "node:crypto";
import { mkdir, open, readFile, chmod } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const GENESIS = "0".repeat(64);
const canonical = value => {
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (value && typeof value === "object") return "{" + Object.keys(value).sort().map(k => JSON.stringify(k) + ":" + canonical(value[k])).join(",") + "}";
  return JSON.stringify(value);
};
const sha256 = value => createHash("sha256").update(typeof value === "string" ? value : canonical(value)).digest("hex");
const required = (value, name, max = 4000) => {
  if (typeof value !== "string" || !value.trim() || value.length > max) throw new Error(name + " must be a non-empty string no longer than " + max + " characters.");
  return value.trim();
};

export function validateProtocol(protocol) {
  if (!protocol || typeof protocol !== "object" || Array.isArray(protocol)) throw new Error("Protocol must be an object.");
  required(protocol.id, "id", 100);
  required(protocol.question, "question", 2000);
  required(protocol.hypothesis, "hypothesis", 2000);
  required(protocol.null_hypothesis, "null_hypothesis", 2000);
  required(protocol.falsifier, "falsifier", 2000);
  required(protocol.baseline_condition, "baseline_condition", 100);
  required(protocol.candidate_condition, "candidate_condition", 100);
  if (protocol.baseline_condition === protocol.candidate_condition) throw new Error("Baseline and candidate conditions must differ.");
  if (!Array.isArray(protocol.metrics) || !protocol.metrics.length || protocol.metrics.some(x => typeof x !== "string" || !x.trim())) throw new Error("Protocol requires named metrics.");
  if (!Array.isArray(protocol.seeds) || protocol.seeds.length < 3 || protocol.seeds.length > 1000 || protocol.seeds.some(x => !Number.isSafeInteger(x) || x < 0) || new Set(protocol.seeds).size !== protocol.seeds.length) throw new Error("Protocol requires 3..1000 unique non-negative integer seeds.");
  if (!Array.isArray(protocol.training_seeds)) throw new Error("training_seeds must be an array.");
  if (protocol.training_seeds.some(x => !Number.isSafeInteger(x) || x < 0)) throw new Error("training_seeds must contain non-negative integers.");
  if (protocol.seeds.some(seed => protocol.training_seeds.includes(seed))) throw new Error("Training and evaluation seeds must be disjoint.");
  required(protocol.task_definition, "task_definition", 5000);
  required(protocol.dataset_or_generator, "dataset_or_generator", 1000);
  return true;
}

function mean(values) { return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null; }
function standardError(values) {
  if (values.length < 2) return null;
  const avg = mean(values);
  const variance = values.reduce((sum, x) => sum + (x - avg) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance / values.length);
}

export async function runRegisteredExperiment(protocol, adapters, { now = () => new Date(), runId = randomUUID() } = {}) {
  validateProtocol(protocol);
  if (!adapters || typeof adapters !== "object") throw new Error("Condition adapters are required.");
  const conditionIds = [...new Set([protocol.baseline_condition, protocol.candidate_condition])];
  for (const id of conditionIds) {
    if (typeof adapters[id]?.run !== "function" || typeof adapters[id]?.evaluate !== "function") throw new Error("Condition " + id + " requires independent run and evaluate functions.");
  }
  const startedAt = (now() instanceof Date ? now() : new Date(now())).toISOString();
  const protocolHash = sha256(protocol);
  const rows = [];
  for (const seed of protocol.seeds) {
    for (const conditionId of conditionIds) {
      const adapter = adapters[conditionId];
      const observation = await adapter.run(Object.freeze({
        seed, split: "evaluation", protocol_id: protocol.id, run_id: runId,
        training_seeds: Object.freeze([...protocol.training_seeds]),
        evaluation_seeds: Object.freeze([...protocol.seeds])
      }));
      const evaluation = await adapter.evaluate(observation, Object.freeze({ seed, condition_id: conditionId, protocol_hash: protocolHash }));
      const metrics = evaluation?.metrics;
      if (!metrics || typeof metrics !== "object" || Array.isArray(metrics)) throw new Error("Evaluator for " + conditionId + " must return a metrics object.");
      const selected = {};
      for (const metric of protocol.metrics) {
        const value = Number(metrics[metric]);
        if (!Number.isFinite(value)) throw new Error("Evaluator omitted finite metric " + metric + " for " + conditionId + ".");
        selected[metric] = value;
      }
      rows.push({
        seed, condition_id: conditionId, verified: evaluation.verified === true,
        evaluator: required(evaluation.evaluator, "evaluator", 300),
        metrics: selected, evidence: evaluation.evidence ?? null,
        observation_sha256: sha256(observation), evaluation_sha256: sha256({ metrics: selected, verified: evaluation.verified === true, evaluator: evaluation.evaluator })
      });
    }
  }
  const summaries = {};
  for (const conditionId of conditionIds) {
    const conditionRows = rows.filter(row => row.condition_id === conditionId);
    summaries[conditionId] = {
      runs: conditionRows.length,
      verified_runs: conditionRows.filter(row => row.verified).length,
      metrics: Object.fromEntries(protocol.metrics.map(metric => {
        const values = conditionRows.filter(row => row.verified).map(row => row.metrics[metric]);
        return [metric, { mean: mean(values), standard_error: standardError(values), n: values.length }];
      }))
    };
  }
  const paired = protocol.metrics.map(metric => {
    const bySeed = new Map(rows.filter(row => row.verified).map(row => [row.seed + ":" + row.condition_id, row.metrics[metric]]));
    const deltas = protocol.seeds.flatMap(seed => {
      const baseline = bySeed.get(seed + ":" + protocol.baseline_condition);
      const candidate = bySeed.get(seed + ":" + protocol.candidate_condition);
      return Number.isFinite(baseline) && Number.isFinite(candidate) ? [candidate - baseline] : [];
    });
    return { metric, paired_runs: deltas.length, candidate_minus_baseline_mean: mean(deltas), standard_error: standardError(deltas) };
  });
  const completedAt = (now() instanceof Date ? now() : new Date(now())).toISOString();
  return {
    schema: "vishn.genesis.experiment-result/1", run_id: runId, protocol_id: protocol.id,
    protocol_sha256: protocolHash, started_at: startedAt, completed_at: completedAt,
    conditions: conditionIds, summaries, paired, rows,
    conclusion: "descriptive_only",
    evidence_boundary: "The runner reports results for the registered protocol and adapters. It does not infer causality, statistical significance, novelty, general intelligence or superiority from descriptive aggregates."
  };
}

export class ResearchLedger {
  constructor(path) {
    this.path = resolve(path);
    this.queue = Promise.resolve();
  }

  async load() {
    let raw;
    try { raw = await readFile(this.path, "utf8"); }
    catch (error) { if (error.code === "ENOENT") return []; throw error; }
    const events = raw.split("\n").filter(Boolean).map((line, index) => {
      try { return JSON.parse(line); } catch { throw new Error("Corrupt research ledger at line " + (index + 1)); }
    });
    let previous = GENESIS;
    for (let index = 0; index < events.length; index++) {
      const event = events[index];
      const body = { sequence: event.sequence, id: event.id, type: event.type, at: event.at, data: event.data, previous_hash: event.previous_hash };
      if (event.sequence !== index + 1 || event.previous_hash !== previous || sha256(body) !== event.hash) throw new Error("Research ledger integrity failure at sequence " + event.sequence + ".");
      previous = event.hash;
    }
    return events;
  }

  append(type, data, at = new Date()) {
    const operation = async () => {
      await mkdir(dirname(this.path), { recursive: true, mode: 0o700 });
      const events = await this.load();
      const previous = events.at(-1)?.hash ?? GENESIS;
      const body = { sequence: events.length + 1, id: randomUUID(), type: required(type, "type", 100), at: (at instanceof Date ? at : new Date(at)).toISOString(), data, previous_hash: previous };
      const event = { ...body, hash: sha256(body) };
      const handle = await open(this.path, "a", 0o600);
      try { await handle.writeFile(JSON.stringify(event) + "\n", "utf8"); await handle.sync(); }
      finally { await handle.close(); }
      await chmod(this.path, 0o600);
      return event;
    };
    const next = this.queue.then(operation, operation);
    this.queue = next.catch(() => {});
    return next;
  }

  async verify() {
    const events = await this.load();
    return { ok: true, events: events.length, head_hash: events.at(-1)?.hash ?? GENESIS };
  }
}
