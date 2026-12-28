# The validation-to-effect gap in agentic operations

**Working paper:** Vishn Research / EXP-005  
**Version:** 0.1 · 28 December 2026  
**Status:** Research proposal and formalisation; no confirmatory results  
**Authors:** Vishn Research

## Abstract

An agent can validate a proposed operation and still execute it under conditions that no longer justify the action. Evidence may be corrected, authority revoked, policy changed, or a resource moved after the last check but before the external effect. This interval is the **validation-to-effect gap**.

This note separates four controls that are often discussed together but provide different guarantees: observational revalidation, conditional commit, fencing, and postcondition verification. It defines a time-indexed validity predicate, identifies the race that remains when a check and an external effect are not atomic, and proposes a controlled evaluation of the resulting trade-offs. The work does not claim that the underlying controls are new. The research question is whether an explicit, machine-checkable contract for delegated agent actions can make the residual guarantee precise and testable across heterogeneous execution providers.

No empirical or confirmatory result is claimed.

## 1. Problem statement

A decision is formed from a particular state of the world. Let an operation be proposed at time (t_0), checked at time (t_v), and applied at time (t_e), where:

[
t_0 leq t_v leq t_e.
]

The check may be correct at (t_v). That does not establish that its assumptions remain true at (t_e). If authority is revoked in the interval ((t_v,t_e)), a last-moment read can still be followed by an unauthorised effect. If a record changes after validation, the operation can be stale even though every check returned success.

We call (Delta = t_e-t_v) the **validation-to-effect gap**. It is not merely network latency. It is the interval during which the assumptions supporting an action can change without the action boundary necessarily observing those changes.

The central question is:

> What guarantee can an agent runtime make about an external action when the facts and permissions that justified it may change between validation and effect?

## 2. Formal model

Represent a proposed operation as:

[
o = (a, E, A, S, P, Q, Q^+, k, 	au)
]

where:

- (a): intended action and parameters;
- (E): evidence snapshot and dependency versions;
- (A): principal, delegated authority and revocation epoch;
- (S): tenant, resource and object scope;
- (P): policy version and applicable constraints;
- (Q): execution preconditions;
- (Q^+): expected postcondition;
- (k): idempotency key;
- (	au): validity deadline or maximum permitted staleness.

Let (X(t)) be the observable execution state at time (t). A validity predicate can be written as:

[
V(o,t) =
E_{mathrm{current}}(t)=E
land A_{mathrm{valid}}(A,t)
land S_{mathrm{current}}(t)=S
land P_{mathrm{current}}(t)=P
land Q(X(t))
land t < 	au.
]

This predicate is a specification, not a claim that every provider exposes all required state or can enforce the predicate atomically. The equality checks are deliberately conservative: a version change invalidates the envelope even when a later semantic comparison might show that the changed value is immaterial. A future study may test selective invalidation, but it must define how equivalence is established and who is authorised to assert it.

A naïve controller checks (V(o,t_v)) and then invokes (a). The unsafe interval is:

[
(t_v,t_e] quad 	ext{when a validity-relevant state transition is not enforced at the effect boundary.}
]

A successful validation therefore proves only that the predicate held at the observation point. It does not prove that the predicate held at the effect's linearization point.

## 3. Distinct control guarantees

The evaluation must not collapse different mechanisms into one label.

| Control | What it can establish | What it cannot establish alone |
|---|---|---|
| Observational revalidation | The latest readable state satisfied the checks at observation time | No intervening change before the effect |
| Conditional commit | Preconditions and the effect are checked atomically by the target | Correctness of evidence or policy not represented in the target's condition |
| Fencing | A target rejects operations carrying an obsolete monotonic epoch or token | Safety when the target does not enforce the token |
| Idempotency | A retry with the same key does not repeat a recognised effect | Whether the first effect was authorised or correct |
| Postcondition verification | The observed resulting state matches, fails to match, or cannot establish the expected outcome | Prevention of an invalid effect that already occurred |

The distinction matters. A verifier can detect an incorrect result after the fact; it cannot retroactively make the effect safe. Idempotency can control duplicate effects; it cannot establish authority. A read immediately before a write narrows the gap but does not eliminate it.

## 4. Proposed contract

The candidate Decision Validity Envelope (DVE) binds an operation to its evidence, authority, scope, policy, preconditions, expiry, idempotency identity and expected postcondition.

At execution, the runtime selects the strongest enforcement mechanism available from the target:

1. **Conditional effect:** use a provider-side conditional update or transaction when the target supports atomic precondition enforcement.
2. **Fenced effect:** pass a monotonic authority or resource epoch that the target itself rejects when stale.
3. **Observed effect:** when neither is available, perform the final permitted revalidation, record the residual race explicitly, and require a human approval or a lower-risk action policy where appropriate.
4. **Outcome verification:** independently inspect the resulting state and classify the outcome as confirmed, failed or unknown.
5. **Recovery:** preserve an unknown outcome across retries and restarts. Reconcile before attempting another effect; reuse the same idempotency identity where the provider contract supports it.

The envelope is not a universal safety guarantee. Its guarantee is conditional on the semantics and enforcement capabilities of the external target. If a target accepts an unconditional write after a separate read, the runtime cannot truthfully claim race-free revocation enforcement.

## 5. Falsifiable hypotheses

**H1 — Conditional enforcement.** Under controlled changes to authority, evidence, policy, scope or preconditions between validation and effect, target-enforced conditional commits or fencing will reduce stale effects relative to check-once and observation-only revalidation.

**H2 — Residual race.** Observation-only revalidation will retain a non-zero stale-effect rate when a validity-relevant change is scheduled after the final read and before the effect.

**H3 — Verification is orthogonal.** Independent postcondition verification will reduce false-completion reports, but will not by itself reduce the number of invalid effects that have already occurred.

**H4 — Stronger gates have a cost.** Conditional enforcement and strict revalidation may increase rejected operations, retries, latency or human intervention. The evaluation must report these costs rather than hide them in a composite score.

Each hypothesis can be rejected. No hypothesis is presented as a finding.

## 6. Evaluation protocol

### 6.1 Baselines

Compare at least:

- check once at decision time;
- observational revalidation immediately before the effect;
- version-based optimistic concurrency control;
- target-enforced conditional commit;
- target-enforced fencing;
- DVE with explicit outcome verification and recovery.

The comparison must document exactly which state each baseline can observe and which conditions the target enforces. A nominal label is not a sufficient baseline specification.

### 6.2 Controlled factors

Inject state changes at defined points: before the final check, between check and effect, during an ambiguous response, and after a partial effect. Vary:

- evidence correction or expiry;
- authority revocation and epoch change;
- policy version change;
- resource or tenant-scope change;
- precondition change;
- token expiry or stale fencing token;
- acknowledgement loss, timeout, process restart and partial side effect;
- target capability: unconditional, conditional, or fencing-aware.

Begin with deterministic schedules and hand-constructed counterexamples. Then use seeded trials and sensitivity sweeps. Do not choose event probabilities to favour the proposed mechanism. Correlated and clustered changes must be evaluated separately from independent-event assumptions.

### 6.3 Outcomes

Report each measure separately:

- stale or unauthorised effects per eligible operation;
- false blocks and unnecessary re-authorisation;
- duplicate effects;
- false-completion reports;
- unknown outcomes and time to reconciliation;
- recovery success and human intervention;
- latency, retries and external calls.

Include denominators, confidence intervals, seed lists, model assumptions and per-scenario results. A lower stale-effect rate is not sufficient if the mechanism simply blocks nearly all work.

### 6.4 Validity checks

Before a confirmatory run:

1. Freeze the formal semantics and baseline implementations.
2. Test each gate with a counterexample that should be rejected.
3. Test each gate with a valid operation that should proceed.
4. Verify that the simulator's state transitions match the written model.
5. Include imperfect and unavailable verifiers; a perfect verifier is an optimistic assumption.
6. Publish the exact simulator version, seed schedule and analysis script.

## 7. Prior work and novelty boundary

The proposal is adjacent to established work on time-of-check/time-of-use vulnerabilities, optimistic concurrency control, transaction validation, capability security, leases, fencing tokens, idempotent APIs, workflow authorisation and runtime verification. Several recent agent-evaluation studies also examine process evidence, monitoring and verification across long-running tasks. These are relevant comparators, not evidence that the present mechanism is novel.

- [AgentMonBench — What Did the Agent Actually Do?](https://arxiv.org/abs/2610.06406) studies monitoring consequential agent decisions and source-linked evidence.
- [BAVAR: Strategic Verification for Long-Running LLM Agents](https://www.mdpi.com/2673-6470/6/4/95) examines verification allocation and lifecycle controls.
- [Verification Transport](https://borowiecki.dev/pdf/2611.18471) studies verifier reliability across abstraction boundaries.
- [Agentic Execution Assurance](https://saridakisstamatischristos.github.io/publications/agentic-execution-assurance/agentic-execution-assurance.pdf) examines observation-bounded certification and runtime enforcement.
- [CWE-367: Time-of-check Time-of-use Race Condition](https://cwe.mitre.org/data/definitions/367.html) describes the underlying class of race condition.

This is a short, targeted reading list, not a systematic review. The repository's [prior-art map](2026-12-23-decision-validity-prior-art.md) records additional adjacent work and review limitations. The name *Decision Validity Envelope* is provisional. Combining known controls does not, by itself, constitute a research contribution.

A defensible contribution would require all of the following:

- a precise failure model for delegated agent actions across an external effect boundary;
- a contract whose semantics differ materially from existing transaction, authorisation or workflow mechanisms;
- a competent implementation and direct comparison with the closest systems;
- evidence that the contract improves a meaningful outcome without unacceptable blocking or operational cost;
- independent reproduction.

If those conditions are not met, the contribution claim must be narrowed or withdrawn.

## 8. Related work and novelty boundary

The repository contains a deterministic synthetic development simulator and unit tests for the EXP-005 mechanism comparison. The simulator's default event probabilities are arbitrary development parameters. It is not calibrated to production traces and does not establish real-world failure rates.

The current simulator assumes independent events, one operation per episode and an idealised verifier. It does not yet model correlated disturbances, multi-step dependency graphs, clock skew, malicious sources, network partitions, rollback, or realistic provider-side atomicity. It must not be used to claim external validity.

**Status: G0 / formalisation and simulator development.** No confirmatory result, independent replication, production validation or novelty claim is asserted.

## 9. Current status and limitations

The repository contains a deterministic synthetic development simulator and unit tests for an earlier mechanism comparison. The current harness samples validity-changing events at episode level; it does **not** yet schedule a change between the final validation and the effect. It therefore cannot test the validation-to-effect race described in this note, cannot evaluate target-side atomic commit semantics, and cannot establish H1 or H2.

The simulator uses arbitrary development probabilities. It is not calibrated to production traces. It assumes independent events, one operation per episode and an idealised verifier. It does not yet model correlated disturbances, multi-step dependency graphs, clock skew, malicious sources, network partitions, rollback, or realistic provider-side atomicity.

**Status: G0 / formalisation and simulator development.** No confirmatory result, independent replication, production validation or novelty claim is asserted.

## 10. Decision rule for the research programme

Proceed to a confirmatory study only when the formal model, target semantics, baseline implementations, counterexamples and analysis plan are frozen. If the mechanism cannot distinguish itself from an ordinary conditional transaction or fencing protocol, report that result and redirect the programme.

The objective is not to give a familiar systems technique a new name. It is to determine exactly what an agent runtime can guarantee at the boundary where reasoning becomes an external effect.

## 11. References and reading map

The following areas require primary-source review before submission: TOCTOU and race-condition analysis; optimistic concurrency control and transaction validation; distributed leases and fencing; capability revocation and delegated authority; idempotent request semantics; runtime verification and postcondition checking.

The targeted review is maintained in [the EXP-005 prior-art note](2026-12-23-decision-validity-prior-art.md). It is a starting bibliography, not a systematic literature review.
