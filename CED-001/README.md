# CED-001 — Computational Existence and Dynamics

CED-001 is an experimental formalism for describing computational entities, state, relations, observations, guarded transformations and invariants.

It is deliberately modest. Version 0.1 defines an executable declarative subset. It does **not** claim a new physical dimension, consciousness, AGI, or a new law of nature. Those remain separate hypotheses requiring independent evidence.

## Structure

- `FOUNDATIONS.md` — mathematical objects, semantics, assumptions and open questions.
- `runtime/interpreter.mjs` — deterministic reference interpreter; no eval, dynamic imports or arbitrary code execution.
- `runtime/interpreter.test.mjs` — executable conformance and failure tests.
- `examples/research-cycle.ced.json` — a small state-transition system.
- `experiments/EXP-001.md` — the full falsifiable experiment protocol.\n- `experiments/EXP-001A.md` and `experiments/exp001-runner.mjs` — an executable seeded differential pilot.

## Run

Requires Node.js 20 or later. From the repository root:

```bash
node --test CED-001/runtime/interpreter.test.mjs
node CED-001/runtime/interpreter.mjs CED-001/examples/research-cycle.ced.json\nnpm run ced:experiment
```

## v0.1 execution model

A CED program declares:
1. entities with stable identifiers and types;
2. directed, labelled relations between declared entities;
3. an initial JSON state;
4. guarded transitions with a finite set of typed effects;
5. invariants that must hold after every accepted transition.

The interpreter accepts only declared operations. A transition is atomic: it either produces a candidate state that satisfies every invariant, or it is rejected without changing the prior state. Each accepted transition produces a hash-linked event record.

The runtime is deterministic for a given program and initial state. It is not an autonomous intelligence. It is the first executable substrate against which later formal claims can be tested.

## Current limitations

- State is JSON-compatible data, not a novel physical substrate.
- Execution is local and synchronous.
- No concurrency, distributed consensus, external I/O, learned policy or self-modifying interpreter is included.
- Hash chaining detects accidental or unauthorised history changes only when the trusted head hash is retained; it is not a digital signature or external trust anchor.
- The interpreter's integrity depends on the host runtime and deployment environment.

## Research rule

Do not call a capability emergent merely because it is expressed declaratively. Any emergence claim must specify what was not explicitly encoded, compare against competent baselines, and survive held-out tests and independent replication.
