import { createRuntime, runDeterministically, applyTransition } from "../runtime/interpreter.mjs";

function makeRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function buildProgram(start, target) {
  return {
    schema: "ced/1",
    id: `exp001-${start}-${target}`,
    entities: [
      { id: "system", type: "system" },
      { id: "candidate", type: "candidate" },
      { id: "reviewer", type: "reviewer" }
    ],
    relations: [
      { from: "system", label: "hosts", to: "candidate" },
      { from: "reviewer", label: "verifies", to: "candidate" }
    ],
    initialState: {
      progress: start,
      target,
      verified: false,
      integrated: false
    },
    transitions: [
      {
        id: "advance",
        when: [{ path: "progress", op: "lte", value: target - 1 }],
        effects: [{ op: "increment", path: "progress", value: 1 }]
      },
      {
        id: "verify",
        when: [
          { path: "progress", op: "gte", value: target },
          { path: "verified", op: "eq", value: false }
        ],
        effects: [{ op: "set", path: "verified", value: true }]
      },
      {
        id: "integrate",
        when: [
          { path: "verified", op: "eq", value: true },
          { path: "integrated", op: "eq", value: false }
        ],
        effects: [{ op: "set", path: "integrated", value: true }]
      }
    ],
    invariants: [
      {
        id: "verification_requires_target",
        predicate: {
          op: "implies",
          if: { path: "verified", op: "eq", value: true },
          then: { path: "progress", op: "gte", value: target }
        }
      },
      {
        id: "integration_requires_verification",
        predicate: {
          op: "implies",
          if: { path: "integrated", op: "eq", value: true },
          then: { path: "verified", op: "eq", value: true }
        }
      }
    ]
  };
}

function referenceBaseline(start, target) {
  const state = { progress: start, target, verified: false, integrated: false };
  let transitions = 0;
  while (state.progress < target) {
    state.progress += 1;
    transitions += 1;
  }
  state.verified = true;
  transitions += 1;
  state.integrated = true;
  transitions += 1;
  return { state, transitions };
}

export function runExp001({ seed = 20261225, cases = 500 } = {}) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw new Error("seed must be an unsigned 32-bit integer");
  if (!Number.isInteger(cases) || cases < 1 || cases > 10000) throw new Error("cases must be an integer from 1 to 10000");
  const random = makeRandom(seed);
  let matches = 0;
  let totalTransitions = 0;
  let maxTransitions = 0;
  const mismatches = [];

  for (let index = 0; index < cases; index += 1) {
    const start = Math.floor(random() * 25);
    const target = start + Math.floor(random() * 26);
    const program = buildProgram(start, target);
    const runtime = createRuntime(program);

    const rejected = applyTransition(runtime, "integrate");
    if (rejected.accepted || rejected.reason !== "guard_not_satisfied") {
      mismatches.push({ index, reason: "premature_integration_not_rejected" });
      continue;
    }

    const result = runDeterministically(runtime, { maxSteps: 100 });
    const baseline = referenceBaseline(start, target);
    const stateMatches = JSON.stringify(result.state) === JSON.stringify(baseline.state);
    const countMatches = result.steps === baseline.transitions;
    if (result.status === "quiescent" && stateMatches && countMatches) {
      matches += 1;
      totalTransitions += result.steps;
      maxTransitions = Math.max(maxTransitions, result.steps);
    } else {
      mismatches.push({
        index,
        status: result.status,
        stateMatches,
        countMatches,
        actual: result.state,
        expected: baseline.state,
        actualTransitions: result.steps,
        expectedTransitions: baseline.transitions
      });
    }
  }

  return {
    experiment: "CED-EXP-001A",
    status: mismatches.length === 0 ? "passed" : "failed",
    seed,
    cases,
    matched: matches,
    mismatched: mismatches.length,
    meanAcceptedTransitions: matches ? totalTransitions / matches : null,
    maxAcceptedTransitions: maxTransitions,
    mismatches: mismatches.slice(0, 20),
    claimBoundary: "Differential conformance for this generated finite-state task family only; no emergence, AGI, physical-dimension or novelty claim."
  };
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  try {
    const seedArg = process.argv.find((value) => value.startsWith("--seed="));
    const casesArg = process.argv.find((value) => value.startsWith("--cases="));
    const result = runExp001({
      seed: seedArg ? Number(seedArg.split("=")[1]) : 20261225,
      cases: casesArg ? Number(casesArg.split("=")[1]) : 500
    });
    console.log(JSON.stringify(result, null, 2));
    if (result.status !== "passed") process.exitCode = 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
