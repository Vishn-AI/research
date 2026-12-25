import test from "node:test";
import assert from "node:assert/strict";
import {
  validateProgram, createRuntime, applyTransition, runDeterministically
} from "./interpreter.mjs";

const base = () => ({
  schema: "ced/1",
  id: "test-system",
  entities: [{ id: "system", type: "system" }, { id: "goal", type: "goal" }],
  relations: [{ from: "system", label: "pursues", to: "goal" }],
  initialState: { stage: "draft", checks: 0, integrated: false },
  transitions: [
    { id: "verify", when: [{ path: "stage", op: "eq", value: "draft" }], effects: [
      { op: "set", path: "stage", value: "verified" }, { op: "increment", path: "checks", value: 1 }
    ] },
    { id: "integrate", when: [
      { path: "stage", op: "eq", value: "verified" },
      { path: "integrated", op: "eq", value: false }
    ], effects: [
      { op: "set", path: "integrated", value: true }
    ] }
  ],
  invariants: [{ id: "integration_requires_verification", predicate: {
    op: "implies",
    if: { path: "integrated", op: "eq", value: true },
    then: { path: "stage", op: "eq", value: "verified" }
  } }]
});

test("accepts a valid declarative program", () => assert.equal(validateProgram(base()), true));

test("rejects unknown schema and duplicate entity identifiers", () => {
  const p = base(); p.schema = "ced/999";
  assert.throws(() => validateProgram(p), /Unsupported CED schema/);
  const q = base(); q.entities.push({ id: "system", type: "duplicate" });
  assert.throws(() => validateProgram(q), /Duplicate entity id/);
});

test("rejects relations to undeclared entities", () => {
  const p = base(); p.relations[0].to = "missing";
  assert.throws(() => validateProgram(p), /declared entities/);
});

test("applies a guarded transition and records hashes", () => {
  const runtime = createRuntime(base());
  const result = applyTransition(runtime, "verify");
  assert.equal(result.accepted, true);
  assert.equal(result.state.stage, "verified");
  assert.equal(result.event.sequence, 1);
  assert.notEqual(result.event.beforeHash, result.event.afterHash);
});

test("does not mutate state when a guard fails", () => {
  const runtime = createRuntime(base());
  const before = structuredClone(runtime.state);
  const result = applyTransition(runtime, "integrate");
  assert.equal(result.accepted, false);
  assert.equal(result.reason, "guard_not_satisfied");
  assert.deepEqual(runtime.state, before);
  assert.equal(runtime.events.length, 0);
});

test("rejects a candidate that violates an invariant atomically", () => {
  const p = base();
  p.transitions.unshift({ id: "unsafe", when: [], effects: [{ op: "set", path: "integrated", value: true }] });
  const runtime = createRuntime(p);
  const before = structuredClone(runtime.state);
  const result = applyTransition(runtime, "unsafe");
  assert.equal(result.accepted, false);
  assert.equal(result.reason, "invariant_violation");
  assert.deepEqual(runtime.state, before);
  assert.equal(runtime.events.length, 0);
});

test("runs declared transitions to a quiescent state", () => {
  const runtime = createRuntime(base());
  const result = runDeterministically(runtime);
  assert.equal(result.status, "quiescent");
  assert.equal(result.steps, 2);
  assert.equal(result.state.stage, "verified");
  assert.equal(result.state.integrated, true);
  assert.equal(result.events.length, 2);
});

test("bounds execution when a transition remains enabled", () => {
  const p = base();
  p.transitions = [{ id: "loop", when: [], effects: [{ op: "increment", path: "checks", value: 1 }] }];
  p.invariants = [];
  const runtime = createRuntime(p);
  const result = runDeterministically(runtime, { maxSteps: 3 });
  assert.equal(result.status, "step_limit");
  assert.equal(result.steps, 3);
  assert.equal(result.state.checks, 3);
});

test("supports logical implication and fails closed on unsupported operators and unsafe paths", () => {
  const p = base();
  p.invariants = [{ id: "bad", predicate: { path: "stage", op: "execute", value: "anything" } }];
  assert.throws(() => validateProgram(p), /Unsupported predicate operator/);
  const q = base();
  q.transitions[0].effects[0].path = "__proto__.polluted";
  assert.throws(() => validateProgram(q), /Invalid path/);
  const r = base();
  r.invariants = [{
    id: "integration_requires_tests",
    predicate: {
      op: "implies",
      if: { path: "integrated", op: "eq", value: true },
      then: { path: "checks", op: "gte", value: 1 }
    }
  }];
  assert.equal(validateProgram(r), true);
  const runtime = createRuntime(r);
  assert.equal(applyTransition(runtime, "verify").accepted, true);
  assert.equal(applyTransition(runtime, "integrate").accepted, true);
});
