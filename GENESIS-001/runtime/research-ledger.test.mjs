import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ResearchLedger, runRegisteredExperiment, validateProtocol } from "./research-ledger.mjs";

const protocol = {
  id: "GENESIS-EXP-001",
  question: "Does a compositional candidate improve exact transfer on unseen compositions?",
  hypothesis: "The candidate has higher held-out exact accuracy than the baseline.",
  null_hypothesis: "The paired accuracy difference is zero or negative.",
  falsifier: "Candidate-minus-baseline mean is not positive.",
  baseline_condition: "baseline",
  candidate_condition: "candidate",
  metrics: ["accuracy", "cost"],
  seeds: [3, 5, 8, 13],
  training_seeds: [101, 103],
  task_definition: "A finite program-composition task with exact expected outputs.",
  dataset_or_generator: "Deterministic synthetic generator v1"
};

test("protocol rejects train/evaluation seed leakage", () => {
  assert.throws(() => validateProtocol({ ...protocol, training_seeds: [3] }), /must be disjoint/);
});

test("runner pairs conditions on identical seeds and preserves raw evidence hashes", async () => {
  const adapters = {
    baseline: {
      run: async ({ seed }) => ({ seed, output: seed % 2 }),
      evaluate: async observation => ({ verified: true, evaluator: "exact-v1", metrics: { accuracy: 0.5, cost: 4 }, evidence: observation })
    },
    candidate: {
      run: async ({ seed }) => ({ seed, output: seed % 2, transfer: true }),
      evaluate: async observation => ({ verified: true, evaluator: "exact-v1", metrics: { accuracy: 0.75, cost: 3 }, evidence: observation })
    }
  };
  const result = await runRegisteredExperiment(protocol, adapters, { now: () => new Date("2026-12-27T00:00:00.000Z"), runId: "run-001" });
  assert.equal(result.rows.length, 8);
  assert.equal(result.summaries.candidate.metrics.accuracy.mean, 0.75);
  assert.equal(result.paired[0].paired_runs, 4);
  assert.equal(result.paired[0].candidate_minus_baseline_mean, 0.25);
  assert.ok(result.rows.every(row => /^[a-f0-9]{64}$/.test(row.observation_sha256)));
  assert.equal(result.conclusion, "descriptive_only");
});

test("runner does not silently score unverified outputs", async () => {
  const adapters = Object.fromEntries(["baseline", "candidate"].map(id => [id, {
    run: async ({ seed }) => ({ seed }),
    evaluate: async () => ({ verified: false, evaluator: "unverified-v1", metrics: { accuracy: 0.99, cost: 1 } })
  }]));
  const result = await runRegisteredExperiment(protocol, adapters);
  assert.equal(result.summaries.candidate.verified_runs, 0);
  assert.equal(result.summaries.candidate.metrics.accuracy.mean, null);
});

test("research ledger persists and detects tampering", async () => {
  const dir = await mkdtemp(join(tmpdir(), "vishn-genesis-"));
  const path = join(dir, "events.jsonl");
  try {
    const ledger = new ResearchLedger(path);
    await Promise.all([
      ledger.append("objective.created", { id: "obj-1" }),
      ledger.append("hypothesis.registered", { id: "hyp-1" }),
      ledger.append("experiment.completed", { id: "exp-1" })
    ]);
    assert.equal((await ledger.verify()).events, 3);
    const raw = await readFile(path, "utf8");
    const rows = raw.trim().split("\n").map(JSON.parse);
    rows[1].data.id = "tampered";
    await writeFile(path, rows.map(row => JSON.stringify(row)).join("\n") + "\n");
    await assert.rejects(() => ledger.verify(), /integrity failure/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
