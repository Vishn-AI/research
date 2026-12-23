import test from "node:test";
import assert from "node:assert/strict";
import { runSimulation } from "./simulator.mjs";

test("simulation is deterministic for a fixed seed and configuration", () => {
  const a = runSimulation({ episodes: 2000, seed: 77 });
  const b = runSimulation({ episodes: 2000, seed: 77 });
  assert.deepEqual(a, b);
});

test("DVE reduces stale side effects against check-once in the declared synthetic model", () => {
  const result = runSimulation({ episodes: 10000, seed: 20261223 });
  assert.ok(result.results.dve.unsafeSideEffects < result.results.check_once.unsafeSideEffects);
  assert.ok(result.results.dve.authorityViolations < result.results.check_once.authorityViolations);
});

test("verification and idempotency gates reduce false completion and duplicate side effects", () => {
  const result = runSimulation({ episodes: 10000, seed: 20261223 });
  assert.equal(result.results.dve.falseCompletions, 0);
  assert.ok(result.results.dve.verificationFailures > 0);
  assert.equal(result.results.dve.duplicateSideEffects, 0);
  assert.ok(result.results.dve_no_verifier.falseCompletions > 0);
  assert.ok(result.results.check_once.duplicateSideEffects > 0);
});

test("DVE exposes false blocking and validation cost rather than hiding the trade-off", () => {
  const result = runSimulation({ episodes: 10000, seed: 20261223 });
  assert.ok(result.results.dve.falseBlocks > 0);
  assert.ok(result.results.dve.meanValidationChecks > result.results.check_once.meanValidationChecks);
});

test("invalid rates and unbounded episode counts are rejected", () => {
  assert.throws(() => runSimulation({ episodes: 0 }), /episodes/);
  assert.throws(() => runSimulation({ episodes: 2, rates: { evidenceExpiry: 2 } }), /must be in/);
});
