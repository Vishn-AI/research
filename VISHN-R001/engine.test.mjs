import test from "node:test";
import assert from "node:assert/strict";
import { runSeed, runExperiment } from "./engine.mjs";

test("verified correction recovers every episode in the stationary synthetic environment", () => {
  const result = runSeed({ seed: 42, episodes: 300 });
  assert.equal(result.correction.recoveryRate, 1);
  assert.equal(result.correction.unverifiedUpdates, 0);
  assert.equal(result.correction.learnedAssociations, 3);
});

test("verified feedback reduces intervention cost after the exploration period", () => {
  const result = runSeed({ seed: 17, episodes: 300 });
  assert.ok(result.correction.lateMeanInterventions < result.correction.earlyMeanInterventions);
  assert.ok(result.correction.meanInterventions < 2);
});

test("results are deterministic for a fixed seed and configuration", () => {
  assert.deepEqual(runSeed({ seed: 9, episodes: 90 }), runSeed({ seed: 9, episodes: 90 }));
});

test("multi-seed report preserves its evidence boundary and zero unverified updates", () => {
  const result = runExperiment({ seeds: 8, episodes: 120 });
  assert.equal(result.experiment, "VISHN-R001");
  assert.equal(result.aggregate.unverifiedUpdates, 0);
  assert.match(result.evidenceBoundary, /Synthetic stationary/);
  assert.equal(result.runs.length, 8);
});

test("invalid experiment budgets are rejected", () => {
  assert.throws(() => runSeed({ seed: -1, episodes: 10 }), /seed/);
  assert.throws(() => runSeed({ seed: 1, episodes: 2 }), /episodes/);
  assert.throws(() => runExperiment({ seeds: 0 }), /seeds/);
});
