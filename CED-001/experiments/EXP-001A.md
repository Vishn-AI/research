# CED-EXP-001A — Differential Semantics Pilot

**Status:** Executable pilot; CI-tested  
**Parent protocol:** [EXP-001](EXP-001.md)

## Question

Does the CED-001 v0.1 interpreter reproduce the terminal state and transition count of a direct reference implementation over a predeclared family of finite-state workflows?

## Method

`exp001-runner.mjs` generates deterministic workflow instances from a recorded 32-bit seed. Each instance has a progress target, a verification transition and an integration transition. It runs the same task through (a) the CED interpreter and (b) a direct imperative reference baseline.

The runner also attempts premature integration and checks that the CED interpreter rejects it without accepting the transition.

## Measures

- exact terminal-state agreement;
- accepted-transition count agreement;
- rejection of premature integration;
- reproducibility for a fixed seed;
- number of generated cases and observed mismatches.

## Reproduction

From the repository root:

```bash
node CED-001/experiments/exp001-runner.mjs --seed=20261225 --cases=500
node --test CED-001/experiments/exp001-runner.test.mjs
```

The GitHub Actions research workflow also runs the CED interpreter test suite. The EXP-001A runner is included in `npm test`.

## Interpretation boundary

A passing run establishes agreement only for this generated task family and the tested implementation. It does not establish a general advantage over finite-state machines, scientific novelty, autonomous capability creation, intelligence, physical dimensionality or computation without energy. A larger and independently specified task family plus competent external implementations are required before making comparative claims.
