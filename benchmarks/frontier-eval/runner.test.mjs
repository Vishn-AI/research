import test from "node:test";
import assert from "node:assert/strict";
import { runBenchmark, validateTask } from "./runner.mjs";

const fixedNow = () => new Date("2026-12-24T12:00:00.000Z");

test("validates stable task identifiers and required fields", () => {
  assert.deepEqual(validateTask({ id: "math-1", domain: "mathematics", prompt: "2+2?" }), {
    id: "math-1", domain: "mathematics", split: "development", prompt: "2+2?"
  });
  assert.throws(() => validateTask({ id: "bad id", domain: "math", prompt: "x" }), /identifier/);
  assert.throws(() => validateTask({ id: "x", domain: "math", prompt: " " }), /prompt/);
});

test("records outputs, hashes, latency metadata and preserves task order", async () => {
  const results = await runBenchmark({
    tasks: [
      { id: "a", domain: "reasoning", prompt: "First" },
      { id: "b", domain: "mathematics", prompt: "Second", split: "validation" }
    ],
    adapter: async ({ task }) => ({ text: `Answer: ${task.prompt}` }),
    modelId: "vishn-test",
    runId: "test-001",
    now: fixedNow
  });
  assert.deepEqual(results.map((r) => r.task_id), ["a", "b"]);
  assert.equal(results[0].status, "completed");
  assert.equal(results[0].output, "Answer: First");
  assert.match(results[0].input_sha256, /^[a-f0-9]{64}$/);
  assert.match(results[0].output_sha256, /^[a-f0-9]{64}$/);
  assert.equal(results[0].observed_at, "2026-12-24T12:00:00.000Z");
});

test("rejects holdout tasks unless explicitly authorised", async () => {
  await assert.rejects(runBenchmark({
    tasks: [{ id: "h1", domain: "science", prompt: "hidden", split: "holdout" }],
    adapter: async () => "answer",
    modelId: "model",
    runId: "run"
  }), /allowHoldout/);
});

test("keeps adapter failures in the result denominator", async () => {
  const results = await runBenchmark({
    tasks: [{ id: "fail", domain: "code", prompt: "test" }],
    adapter: async () => { throw new Error("provider unavailable"); },
    modelId: "model",
    runId: "run",
    now: fixedNow
  });
  assert.equal(results.length, 1);
  assert.equal(results[0].status, "failed");
  assert.equal(results[0].error_message, "provider unavailable");
});

test("records malformed adapter responses as failures", async () => {
  const [result] = await runBenchmark({
    tasks: [{ id: "bad", domain: "language", prompt: "test" }],
    adapter: async () => ({ answer: "not the declared field" }),
    modelId: "model",
    runId: "run"
  });
  assert.equal(result.status, "failed");
  assert.equal(result.error_code, "INVALID_ADAPTER_RESPONSE");
});

test("rejects duplicate task identifiers before running an adapter", async () => {
  let calls = 0;
  await assert.rejects(runBenchmark({
    tasks: [
      { id: "same", domain: "reasoning", prompt: "one" },
      { id: "same", domain: "reasoning", prompt: "two" }
    ],
    adapter: async () => { calls++; return "ok"; },
    modelId: "model",
    runId: "run"
  }), /Duplicate task id/);
  assert.equal(calls, 0);
});
