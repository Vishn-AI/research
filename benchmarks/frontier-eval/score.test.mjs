import test from "node:test";
import assert from "node:assert/strict";
import { evaluateResults, normalizeAnswer } from "./score.mjs";

const tasks = [
  { id: "m1", domain: "mathematics", split: "development", expected: "323" },
  { id: "l1", domain: "logic", split: "validation", expected: "yes" },
  { id: "s1", domain: "science", split: "development", expected: "joule" }
];
const result = (task_id, output, status = "completed") => ({ task_id, output, status, latency_ms: 12 });

test("normalizes surrounding and repeated whitespace without changing case", () => {
  assert.equal(normalizeAnswer("  42  "), "42");
  assert.equal(normalizeAnswer("a\t b\n\n c"), "a b\nc");
  assert.notEqual(normalizeAnswer("HELLO"), normalizeAnswer("Hello"));
});

test("scores exact answers and reports domain/split breakdowns", () => {
  const report = evaluateResults({ tasks, results: [result("m1", "323"), result("l1", "yes"), result("s1", "Joule")] });
  assert.equal(report.overall.task_count, 3);
  assert.equal(report.overall.correct_count, 2);
  assert.equal(report.overall.exact_match_accuracy, 2 / 3);
  assert.equal(report.by_domain.mathematics.exact_match_accuracy, 1);
  assert.equal(report.by_domain.science.exact_match_accuracy, 0);
  assert.equal(report.by_split.validation.correct_count, 1);
});

test("counts missing and failed outputs as incorrect", () => {
  const report = evaluateResults({ tasks, results: [result("m1", "323"), result("l1", null, "failed")] });
  assert.equal(report.missing_result_count, 1);
  assert.equal(report.overall.incorrect_or_missing_count, 2);
});

test("rejects duplicate task identifiers", () => {
  assert.throws(() => evaluateResults({ tasks: [...tasks, tasks[0]], results: [] }), /Duplicate task id/);
});

test("rejects duplicate and unknown result identifiers", () => {
  assert.throws(() => evaluateResults({ tasks, results: [result("m1", "323"), result("m1", "323")] }), /Duplicate result/);
  assert.throws(() => evaluateResults({ tasks, results: [result("unknown", "323")] }), /Unknown result/);
});

test("holdout scoring is gated", () => {
  const holdout = [{ id: "h1", domain: "logic", split: "holdout", expected: "no" }];
  assert.throws(() => evaluateResults({ tasks: holdout, results: [] }), /requires allowHoldout/);
  assert.equal(evaluateResults({ tasks: holdout, results: [], allowHoldout: true }).task_count, 1);
});
