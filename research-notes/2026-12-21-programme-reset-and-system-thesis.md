# Programme reset — from research catalogue to a testable operational intelligence system

**Date:** 2026-12-21  
**Status:** Research and engineering specification. No new empirical result, theorem, novelty claim, or production capability is asserted.

## 1. Why this reset is necessary

The current programme has useful ingredients—operational state, evidence, commitments, control, specialist execution, verification and adaptation—but the public record risks becoming a catalogue of topics and small synthetic demonstrations. A list of disciplines is not a unified theory. A set of deterministic functions is not an independently operating intelligence. Passing unit tests is not evidence that a business can safely delegate consequential work.

The core repository's current README and `engine/intelligence-cycle.js` describe a model-free bounded kernel. The code selects evidence-grounded overdue commitments and signals, optimises a candidate portfolio, calls registered specialists only when execution is explicitly requested, and accepts completion only when a specialist verifier returns `verified=true`. The README explicitly says external actions and live business-system execution are not yet wired. The self-model consumes supplied declarations and observations; it does not introspect arbitrary runtime state. Adaptation proposes candidates but does not mutate live policy.

These are useful boundaries. They also mean Vishn is not yet the autonomous business-operations system in the product thesis. The gap is implementation and validation, not branding.

## 2. Product-level research question

Can a bounded operational intelligence system continuously maintain a justified, revisable model of an organisation; select and coordinate permitted interventions; execute them through reliable interfaces; independently verify their effects; and adapt its policies from attributable outcomes without violating safety, authority, privacy or resource constraints?

This is a programme question, not a claim that existing literature has not addressed its components.

## 3. Operational definition of the target

For this programme, “self-aware” must mean **operational self-modeling**, not subjective consciousness. A system has an operational self-model only if it can report, with runtime evidence:

- which capabilities are implemented, enabled, degraded or unavailable;
- which dependencies and tools are reachable and with what observed health;
- which actions it is authorised to perform in the current tenant and context;
- what state, evidence and assumptions its current decision depends on;
- what it cannot currently observe or establish;
- which recent actions succeeded, failed, remain pending or have uncertain side effects.

“Self-evolving” must mean **bounded, evidence-driven adaptation**, not unreviewed self-modification. Candidate policies are versioned, evaluated in shadow or replay, checked against safety constraints and regression suites, and promoted only through an explicit authorisation gate. The incumbent policy remains recoverable. No system should rewrite its own executable code or widen its permissions as a side effect of learning.

These definitions make the ambition testable without implying consciousness.

## 4. Unified system model

Let the real organisation state at discrete time t be x_t. It is only partially observable. The system receives observations o_t from connectors, users, event streams and internal execution receipts.

Maintain a belief/state estimate:

```
b_t = Update(b_{t-1}, o_t, provenance_t, temporal_context_t)
```

The operational state must distinguish at least:
- observed event;
- asserted fact;
- verified fact;
- assumption;
- forecast;
- commitment/obligation;
- decision;
- authorised action;
- execution attempt;
- verified outcome;
- unresolved contradiction.

Each assertion carries source, scope, valid time, transaction/observation time, confidence basis, dependency lineage and supersession/retraction status. Unknown is a first-class value; it is not coerced to false or healthy.

A decision is:

```
d_t = Policy(b_t, objective_t, constraints_t, resource_state_t)
```

A permitted intervention must satisfy:

```
a_t ∈ A(b_t, permissions_t, policy_version_t, budget_t)
```

The execution lifecycle is:

```
observe → reconcile → detect → decide → authorise → plan
        → assign → execute → verify → commit outcome → learn
```

Each transition is durable and auditable. An action is not complete because a worker returned text or an API returned HTTP success. Completion requires domain-specific postconditions, evidence of the resulting state, and explicit handling of partial/unknown effects.

A general optimisation objective can be expressed as:

```
maximise  E[operational_value]
          - λ₁ invalid_action_cost
          - λ₂ false_completion_cost
          - λ₃ delay_cost
          - λ₄ resource_cost
          - λ₅ oversight_cost
subject to authority, tenant isolation, privacy, safety and budget constraints.
```

The weights are context-dependent policy parameters, not universal constants. They must be exposed and sensitivity-tested rather than hidden in a single “intelligence score”.

## 5. Research tracks must converge on shared interfaces

The programme should no longer treat disciplines as disconnected essays. Each track must deliver a model or mechanism that composes with the operational lifecycle.

### T1 — Organisational state and memory
Study event sourcing, bitemporal databases, process mining, knowledge representation, provenance, causal models and uncertainty. Deliver a versioned operational-state contract and replay semantics.

### T2 — Cybernetics and decision control
Study feedback control, partially observable decision processes, robust/model-predictive control, constrained optimisation and stability. Deliver decision policies with explicit objectives, constraints, uncertainty and failure envelopes.

### T3 — Distributed coordination
Study distributed systems, transaction protocols, multi-agent planning, market/task allocation, workflow nets and fault tolerance. Deliver leases, idempotency, durable task state, cancellation, retry semantics, compensation and dependency-aware scheduling.

### T4 — Execution and formal verification
Study design-by-contract, temporal logic, runtime verification, model checking, proof-carrying actions and database transaction semantics. Deliver preconditions, invariants, postconditions and independent verifiers for each action class.

### T5 — Adaptation and runtime self-model
Study online learning, safe exploration, meta-control, software self-adaptation, change-point detection and causal evaluation. Deliver measured runtime capability state, shadow policy evaluation, drift detection, rollback and controlled promotion.

### T6 — Mathematical and computational intelligence
Study decision theory, Bayesian inference, optimisation, graph algorithms, information theory, causal inference and computational learning theory. Mathematical machinery must be selected because it solves a defined subproblem; equations are not evidence of intelligence by themselves.

### T7 — Operational economics and external validity
Study workflow economics, human factors, organisational authority and empirical evaluation. Establish whether the system improves real operational outcomes against existing software, human processes and simpler automation.

## 6. Required baselines

Every proposed mechanism must be compared against baselines that can plausibly solve the same task:

1. current human/manual process, where measurable and ethically collectable;
2. deterministic rules/workflow automation;
3. one central controller without specialist decomposition;
4. specialist decomposition without shared memory or verification;
5. established workflow/process-mining/runtime-verification systems where applicable;
6. a competent general-purpose model-assisted workflow, if the product comparison includes such systems and the test can be conducted fairly;
7. the incumbent Vishn implementation.

Do not choose a deliberately weak baseline. Publish configuration and tuning effort for every comparator.

## 7. Evidence gates

Use these gates for both research and engineering:

- **G0 — Specification:** precise task, threat/failure model, assumptions and falsifiable hypotheses.
- **G1 — Implementation:** executable code, tests, schemas and reproducible environment.
- **G2 — Controlled evaluation:** meaningful baselines, fixed protocol, multiple scenarios/seeds where appropriate, uncertainty and error analysis.
- **G3 — Independent replication:** separate implementation or independent rerun confirms the result.
- **G4 — Operational validation:** governed real-world use, independently checkable outcomes, failure disclosure and measured economic value.
- **G5 — Public claim:** only claims supported by the preceding evidence; link the underlying record and state scope and limitations.

A higher gate is not implied by a lower one. Unit tests establish specified software behaviour on tested cases, not scientific validity. Synthetic data cannot establish customer impact. A working demo cannot establish continuous autonomy.

## 8. Immediate engineering priorities

The product gap is now concrete. The next core implementation sequence should be:

1. **Durable operational state:** versioned event/evidence/commitment/outcome schemas, bitemporal semantics, tenant-scoped provenance, correction and retraction.
2. **Connector boundary:** authenticated, least-privilege adapters with read/write scopes, rate limits, idempotency keys, durable receipts and revocation.
3. **Action contracts:** per-action preconditions, approval rules, expected effects, postconditions, compensation and uncertain-outcome handling.
4. **Durable orchestration:** persisted task graph, worker leases, timeouts, retry policy, cancellation, dependency tracking and recovery after process restart.
5. **Independent verification:** read-after-write or external evidence checks; never let the executing worker be the sole authority on success.
6. **Runtime self-model:** derive capability and health state from actual registered components and live probes, not hand-written claims alone.
7. **Guarded adaptation:** shadow/replay evaluation, drift detection, safety constraints, policy versioning and rollback.
8. **End-to-end business workflow:** choose one narrow workflow with measurable business value, then make it operate from observation through verified outcome.

Do not call the system autonomous until it can run a defined workflow repeatedly, recover from injected failures, respect permissions, and verify outcomes without a user prompt at every step.

## 9. First end-to-end acceptance test

Select one bounded workflow, such as receivables follow-through, only after defining the target organisation, data permissions and action authority.

A valid test must:
- ingest actual or explicitly synthetic records with provenance;
- detect a real operational condition;
- explain the evidence and uncertainty;
- create a durable task plan;
- assign work to a specialist with declared capability;
- execute only permitted operations;
- survive duplicate events, delayed updates, process restart and tool failure;
- independently verify the resulting business state;
- record the outcome and cost;
- produce a useful operator report;
- compare against a deterministic workflow baseline.

Primary metrics: verified task completion, false completion, invalid action, missed obligation, time-to-resolution, human intervention minutes, recovery rate, cost per verified outcome and evidence coverage. Report all metrics separately; do not hide safety failures inside an aggregate score.

## 10. Prior-art and novelty discipline

No integrated architecture is claimed as novel here. The component fields have deep prior art. The research opportunity, if one exists, must be identified through a specific gap and a comparative result—not by renaming established ideas or assembling familiar components.

For every future novelty claim:
1. state the exact technical contribution in one falsifiable sentence;
2. search scholarly databases and primary archives using synonyms and adjacent terminology;
3. identify the closest prior systems and papers;
4. construct a feature/theorem comparison;
5. reproduce or formally analyse the closest baseline;
6. disclose unresolved searches and competing explanations;
7. withdraw the claim if the distinction is only terminology or integration.

## 11. Explicit non-goals and honesty rules

- No claim of consciousness or subjective self-awareness.
- No claim of general intelligence from bounded domain performance.
- No claim of self-evolution from a candidate-policy function.
- No claim of independence merely because no external language model is called.
- No claim of superiority to Anthropic or any other laboratory without a fair, reproducible, task-relevant comparison.
- No invented citations, experiments, customers, results or CI status.
- No website research publication for G0/G1 work unless clearly labelled as a proposal or engineering note.
- No automatic live policy promotion, permission expansion or irreversible external action.

## 12. Next falsifiable research question

**RQ-next:** Under delayed, duplicated, contradictory and partially unavailable observations, can a provenance- and time-aware operational state model reduce false completion and invalid action rates compared with (a) latest-write-wins state, (b) a conventional event-sourced projection, and (c) a bitemporal projection without explicit source-dependency lineage?

The experiment must include correlated source errors, retroactive corrections, clock skew, retractions, duplicate delivery, partial side effects and process restart. It must also measure delay and unnecessary blocking, because a system that never acts can trivially avoid some invalid actions.

No result is reported yet. The immediate deliverable is the protocol, data generator, baselines and executable tests. A result should be published only after the protocol is frozen and the experiment runs.

---

**Current assessment:** Vishn has a model-free orchestration/control prototype and research scaffolding. It does not yet have a validated, continuously operating business-operations intelligence system. This programme reset makes that gap explicit and defines the evidence required to close it.
