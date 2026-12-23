# Operational state integrity: a research programme proposal

**Date:** 23 December 2026  
**Status:** G0 — research proposal; hypotheses and protocol not yet preregistered  
**Scope:** Public Vishn research into systems intelligence for business operations  
**Claim boundary:** This document proposes a research direction. It does not establish novelty, empirical superiority, general intelligence or production readiness.

## 1. Research thesis

A business operation is not a static question-answering task. It is an intervention in a changing, partially observed environment.

An operational system may form a decision from one version of the world, receive delegated work from another component, and cause an external effect after the world has changed again. During that interval:

- an upstream record may be corrected;
- multiple records may turn out to share one source;
- a permission or delegation may be revoked;
- a policy or resource scope may change;
- a precondition may cease to hold;
- an external action may partially complete while its acknowledgement is lost;
- a worker may report success without establishing the resulting external state.

The central research question is:

> **How can an operational intelligence system preserve the validity of its knowledge, authority and intended effects across a distributed operation whose environment changes asynchronously?**

The programme studies the relationship between three distinct states:

1. **Epistemic state:** what the system believes, why it believes it, and what remains uncertain.
2. **Normative state:** what the system is permitted or required to do, by whom, under which scope and policy.
3. **External state:** what actually changed in the systems and processes being operated.

These states can diverge. A reliable operational system must detect and manage that divergence rather than collapse it into a single status or confidence score.

## 2. Candidate construct: operational state integrity

We propose *operational state integrity* (OSI) as a construct to formalise and test. The term is provisional.

For an operation (o), define its decision context:

[
\Omega_o = (E, G, T, A, P, Q, F, V)
]

where:

- (E): evidence snapshot used to justify the operation;
- (G): dependency and provenance graph for the evidence;
- (T): valid-time, observation-time and freshness constraints;
- (A): principal, delegation, scope and authority epoch;
- (P): policy version and applicable constraints;
- (Q): operation preconditions and resource invariants;
- (F): fencing, idempotency and execution identity;
- (V): independent postcondition and recovery contract.

The proposed execution invariant is:

[
\operatorname{Admissible}(o,t_e) =
C_E \land C_G \land C_T \land C_A \land C_P \land C_Q \land C_F
]

Each predicate must be defined operationally. In outline, they ask whether evidence remains admissible, dependencies are understood, time bounds hold, authority remains current, policy is unchanged, preconditions still hold, and the execution identity has not been invalidated or consumed.

A separate verification condition is required after the effect:

[
\operatorname{Verified}(o) =
\operatorname{Observe}_{independent}(S_{external})
\models V
]

A worker's own completion message is not independent evidence of the external postcondition.

If the outcome is ambiguous—for example, an external system may have applied an action but its acknowledgement was lost—the operation must enter an explicit unresolved state. Retrying blindly can duplicate effects. Declaring failure can also be false. Reconciliation is a separate operation with its own evidence and authority requirements.

This formalisation is a hypothesis about a useful systems boundary, not a claim that the tuple or invariant is novel. Its components overlap with established database, distributed-systems, security and formal-methods work.

## 3. What might be new—and what might not

The broad ingredients are not new:

- optimistic concurrency control and transaction validation;
- serializable transactions and version checks;
- leases, fencing tokens and idempotency;
- capability-based authorisation and revocation;
- event sourcing and bitemporal data;
- sagas and distributed recovery;
- runtime verification and design-by-contract;
- agent trajectory and outcome evaluation;
- evidence provenance and dependency analysis.

A contribution cannot be claimed by renaming or combining these ideas.

The candidate gap to investigate is narrower:

> Do existing agent and workflow evaluation methods adequately measure the coupled failure of epistemic validity, authority validity and uncertain external effects across delegated, long-running operations?

This question must be tested against primary literature and mature implementations. If the closest existing systems already provide the same guarantees, the proposed mechanism claim should be withdrawn. A carefully designed negative result would still be useful.

## 4. Experimental environment proposal

Build a deterministic, inspectable operational environment in which tasks have hidden ground truth and agents receive only partial observations.

The environment should represent:

- organisations, customers, suppliers, accounts, invoices, payments and obligations;
- event streams with separate event time and observation time;
- records with explicit source lineage and configurable dependence;
- policies, principals, delegations, scopes and revocation epochs;
- operations with non-zero latency and declared preconditions;
- external effects that may succeed, fail, partially apply or return ambiguous acknowledgements;
- independent read paths for postcondition verification;
- human approval and escalation as measurable actions.

The first environment should be synthetic and domain-bounded. It must not use customer data or claim real-world frequency from arbitrary simulator parameters.

### Perturbation families

1. Evidence correction after the initial decision.
2. Delayed observations and stale snapshots.
3. Correlated records that appear to be independent.
4. Conflicting assertions with different authority and valid-time intervals.
5. Permission revocation or scope reduction during delegation.
6. Policy changes between planning and execution.
7. Preconditions changing during operation latency.
8. Partial side effects and lost acknowledgements.
9. Retries, duplicate delivery and stale fencing tokens.
10. Independent verification sources that are delayed, unavailable or contradictory.

Perturbations should be independently controllable and composable. The benchmark should include both isolated and interacting failures.

## 5. Baselines

Comparisons must include competent implementations, not deliberately weak straw men.

Depending on the task, the baseline set should include:

- check-once execution;
- ordinary workflow approval with execution-time permission checks;
- optimistic concurrency control or version validation;
- serializable transaction handling where the environment supports it;
- leases and fencing tokens;
- idempotency keys and transactional outbox patterns;
- saga-style recovery for multi-step effects;
- evidence-only revalidation;
- authority-only revalidation;
- revalidation without independent postcondition checks;
- a competent single-agent controller;
- specialist decomposition with shared state;
- specialist decomposition with independent verification;
- the proposed integrated mechanism;
- an oracle/full-information upper bound, clearly marked as non-deployable.

Every baseline receives comparable information, tools, compute and tuning budget. The protocol must document implementation details and known limitations.

## 6. Hypotheses

The following are candidate hypotheses. They must be narrowed and preregistered after the prior-art review and pilot runs.

- **H1 — stale-decision control:** execution-boundary validation reduces invalid side effects under asynchronous evidence or authority changes relative to check-once execution.
- **H2 — safety/availability trade-off:** stronger validation reduces some invalid operations but can increase false blocking, re-authorisation and completion latency.
- **H3 — independent verification:** a separate postcondition check reduces false-completion reports, especially under partial effects and ambiguous acknowledgements.
- **H4 — provenance dependence:** dependency-aware evidence handling improves decisions when multiple records repeat a common upstream assertion, without materially degrading cases with genuinely independent observations.
- **H5 — recovery correctness:** explicit unresolved states and reconciliation reduce duplicate effects and incorrect terminal-state claims after timeouts.
- **H6 — composition cost:** the integrated mechanism's reliability gains, if any, remain useful after accounting for latency, tool calls, compute and human intervention.

A null result, a result limited to one perturbation family, or a result in which ordinary transaction controls perform equally well must be reported as such.

## 7. Measurement

Do not compress the results into one weighted score. Report at least:

### Correctness and control
- correct terminal state;
- task completion rate;
- invalid or stale side effects per eligible operation;
- false authorisation and false blocking;
- precondition violation rate;
- policy and scope violation rate.

### Evidence quality
- stale evidence use;
- provenance completeness;
- dependence misclassification;
- contradiction handling;
- calibration and decision regret.

### Execution and recovery
- false-completion rate;
- duplicate side effects;
- partial-effect detection;
- unresolved-state duration;
- recovery success and recovery cost;
- independent postcondition coverage.

### Operational cost
- end-to-end latency and tail latency;
- external calls and retries;
- compute and token cost where applicable;
- human approval and intervention minutes;
- cost per correctly verified terminal outcome.

Report denominators, confidence intervals, missing runs, worst-case slices and failure traces. Do not hide a safety regression behind higher task completion.

## 8. Experimental design

Start with a pilot whose only purpose is to validate the simulator and estimate variance. Do not use pilot outcomes as confirmatory evidence.

Before confirmatory runs:

1. freeze task generators, perturbation distributions and baseline implementations;
2. preregister primary outcomes and the statistical analysis;
3. determine sample size using pilot variance and a declared minimum effect of interest;
4. separate development, validation and held-out test seeds;
5. use paired trials where the environment permits identical initial states and perturbations;
6. publish all exclusions and protocol deviations;
7. run ablations for each component of the proposed mechanism;
8. invite an independent replication.

Ablations should isolate evidence freshness, dependency lineage, authority epochs, precondition checks, fencing/idempotency, independent verification and recovery logic. The integrated system must not receive credit for a component whose contribution has not been measured.

## 9. Prior-art programme

The first review must go beyond agent papers. It should include primary sources and implementation documentation from:

- distributed transaction processing and optimistic concurrency control;
- temporal and bitemporal databases;
- capability security, delegated authority and revocation;
- workflow engines, sagas and transaction outboxes;
- leases, fencing and idempotent APIs;
- runtime verification and formal methods;
- process mining and enterprise agent benchmarks;
- long-horizon agent evaluation and process-based grading.

Existing enterprise benchmarks already study multi-step workflows and stateful software interaction. Anthropic has published guidance on multi-turn agent evaluation, intermediate traces and environment-grounded outcomes. The research must compare with this work directly rather than claim that such evaluation is absent.

Starting points include:

- [WorkArena (ICML 2024)](https://proceedings.mlr.press/v235/drouin24a.html)
- [Anthropic: Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)
- [EnterpriseOps-Gym overview](https://www.turing.com/case-study/powering-servicenow-enterpriseops-gym-with-execution-grounded-workflows)

This list is not exhaustive and does not constitute a systematic review.

## 10. Publication sequence

The work should be separated into independently reviewable contributions:

1. **Formal model and prior-art review:** define OSI, assumptions, threat model and closest existing mechanisms.
2. **Environment and benchmark:** release the task generator, state machine, perturbation controls, graders and baseline contracts.
3. **Mechanism evaluation:** test whether the proposed validity envelope adds measurable value over competent transaction and workflow baselines.
4. **Operational validation:** only after controlled evaluation, test bounded workflows with explicit human authority and independently verified outcomes.

A benchmark contribution and a mechanism contribution are different claims. Neither should be assumed in advance.

## 11. Failure conditions and stop rules

The proposed mechanism claim should be withdrawn or narrowed if:

- ordinary transaction or workflow controls provide equivalent guarantees;
- improvements disappear under competent baseline tuning;
- reliability gains are offset by unacceptable false blocking or operational cost;
- the system cannot independently verify its claimed postconditions;
- the benchmark is too narrow or easy to game;
- results do not reproduce across seeds or independent implementations;
- the proposed construct adds terminology but no measurable explanatory or engineering value.

The programme should publish negative results and preserve the original protocol.

## 12. Evidence status

| Gate | Requirement | Current status |
|---|---|---|
| G0 | Formal question, prior art, assumptions and protocol | In progress |
| G1 | Executable environment, tests and baseline contracts | Not complete |
| G2 | Controlled evaluation with uncertainty and ablations | Not started |
| G3 | Independent replication | Not started |
| G4 | Governed operational validation | Not started |
| G5 | Public claims bounded by established evidence | Not eligible |

The current DVE simulator is a development harness with arbitrary synthetic event parameters. It is not a confirmatory experiment. The programme makes no claim of superiority over Anthropic or any other research organisation.

## 13. Governing standard

The ambition is to produce work that a skeptical systems researcher can inspect, reproduce, challenge and improve.

A compelling research programme is not one with the largest vocabulary or the boldest claim. It is one that identifies a consequential unknown, makes the unknown precise, builds a fair test, compares against the strongest relevant alternatives and accepts the result even when the hypothesis fails.
