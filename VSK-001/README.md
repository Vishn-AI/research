# Vishn Seed Kernel (VSK-001)

**Status:** Executable prototype  
**Purpose:** The smallest useful kernel for a system that can pursue an objective, expand its own task graph through a planner, execute registered capabilities, verify outcomes independently, retain evidence and continue within explicit resource limits.

## The bootstrap idea

Do not attempt to create the entire intelligence in one implementation. Build a small control kernel with a stable contract:

`objective → propose tasks → select → execute → verify → retain evidence → repeat`

The kernel does not need to contain every future capability. It needs to make new capabilities composable without allowing unverified proposals to become trusted execution.

## Implemented

- A goal-bearing manifest and dependency-aware task graph.
- Priority-based selection among ready tasks.
- A planner interface that can propose up to five new tasks per cycle.
- Strict capability and verifier allowlists.
- Independent verification before a task is marked complete.
- Bounded retries, task count and cycle count.
- Append-only, hash-linked event records with a chain verifier.
- Failure, blocked and budget-exhausted states that are not reported as success.

## What "self-finishing" means here

The kernel can accept new task proposals from a planner and continue executing them without a human having to issue each next instruction. A planner may be a model-backed research agent or a later native Vishn component. The kernel itself is model-agnostic.

This version does **not** invent its own new algorithms, write arbitrary source code, deploy itself, obtain credentials or run continuously. Those require separate, testable capabilities. In particular, a proposed code change must be built in an isolated branch, run against tests and baselines, and remain untrusted until an independent review gate accepts it.

## Trust boundary

1. The planner may propose tasks, but cannot register executable code.
2. Executors are explicitly registered by the host.
3. A task is complete only when its independent verifier returns a passing verdict with evidence.
4. The kernel has hard task, retry and cycle limits.
5. Failed verification is recorded; it is never silently converted into success.
6. No external action or production deployment is enabled by this kernel.

## Run

Requires Node.js 20+.

```bash
node --test VSK-001/runtime/seed-kernel.test.mjs
```

## Next implementation gate

Connect a bounded research planner that can read the Vishn research backlog and propose evidence-bearing tasks. Then add a sandboxed code-change capability that creates a branch and pull request, runs CI, and cannot merge or deploy. Only after repeated held-out evaluations should the system be allowed to expand its own capability catalogue.
