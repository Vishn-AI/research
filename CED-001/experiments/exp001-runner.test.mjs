import test from "node:test";
import assert from "node:assert/strict";
import { runExp001 } from "./exp001-runner.mjs";

test("CED-EXP-001A matches the direct reference baseline over seeded cases", () => {
  const result = runExp001({ seed: 20261225, cases: 500 });
  assert.equal(result.status, "passed");
  assert.equal(result.matched, 500);
  assert.equal(result.mismatched, 0);
});

test("CED-EXP-001A is reproducible for a fixed seed", () => {
  const first = runExp001({ seed: 42, cases: 100 });
  const second = runExp001({ seed: 42, cases: 100 });
  assert.deepEqual(first, second);
});

test("CED-EXP-001A rejects invalid experiment bounds", () => {
  assert.throws(() => runExp001({ seed: -1, cases: 10 }), /unsigned 32-bit/);
  assert.throws(() => runExp001({ seed: 1, cases: 0 }), /cases must be/);
});
