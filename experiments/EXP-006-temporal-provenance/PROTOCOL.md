# EXP-006 — Provenance-aware operational state under temporal and source faults

**Protocol version:** 0.1  
**Protocol date:** 2026-12-21  
**Status:** Renumbered from PR #1 branch EXP-004 (main EXP-004 is correlated evidence); reference pilot and post-pilot exploratory sensitivity analysis executed — see results/  
**Evidence gate:** G1 — reference implementation and tests executed; exploratory synthetic results only (not G2 confirmatory)  
**Claim status:** Synthetic experimental observations only; no novelty, superiority or operational claim

## Abstract

Business-operation systems often receive late, duplicated, contradictory, corrected and partially unavailable records. A state projection can therefore be internally consistent while being wrong about what was true, when it was true, who asserted it, or whether a later correction invalidated an earlier decision. EXP-006 tests whether an operational-state representation that preserves valid time, observation time, source lineage, correction/retraction semantics and uncertainty can reduce downstream false completion and invalid action compared with simpler state representations.

This experiment is deliberately narrow. It does not test general intelligence, broad autonomy or business value. It tests one foundational mechanism that any dependable operational system must get right.

## 1. Research question

Under delayed, duplicated, contradictory and partially unavailable observations, does a provenance- and time-aware operational state model reduce false completion and invalid action relative to:
- B0: latest-write-wins state;
- B1: conventional event-sourced projection with event order but no explicit source-dependency lineage;
- B2: bitemporal projection without explicit source-dependency lineage;
- B3: provenance- and time-aware projection with explicit correction, retraction, uncertainty and source-dependency semantics?

The comparison must also measure unnecessary blocking and decision latency. A policy that refuses every action can appear safe while being operationally useless.

## 2. Hypotheses

- **H1 (primary, directional):** B3 will produce a lower false-completion rate than B0, B1 and B2 under retroactive corrections and contradictory-source scenarios.
- **H2 (primary, directional):** B3 will produce a lower invalid-action rate than B0, B1 and B2 when action preconditions depend on corrected or superseded evidence.
- **H3 (trade-off):** B3 may increase abstention, blocking or decision latency. Its safety improvement is useful only if the cost remains bounded and is reported.
- **H4 (interaction):** The benefit of B3 will be largest when faults combine (for example, delayed correction plus duplicate delivery plus correlated source error), rather than when each fault is tested in isolation.
- **H5 (negative control):** Under clean, ordered, non-contradictory input, B3 should not materially outperform simpler baselines; a large clean-case advantage would prompt inspection for implementation asymmetry or benchmark leakage.

These are hypotheses, not findings. No threshold, effect size or significance claim is fixed after observing results.

## 3. Unit of analysis and operational task

The unit is one synthetic business case containing a small dependency graph of operational facts and obligations. Examples include an invoice, a payment, a contract term, a customer confirmation and a resulting follow-up obligation.

Each case defines:
- latent ground-truth events and state transitions;
- source-specific observations, including source identity and reliability class;
- valid-time and observation-time values;
- dependencies between assertions;
- correction, retraction and supersession relationships;
- an action policy with explicit preconditions;
- expected postconditions and an independently computed outcome label.

The state engines receive observations only. The evaluator retains the latent ground truth and is not exposed to the engines.

## 4. Fault model

Generate cases with independently controlled and combined faults:

1. **Duplicate delivery:** identical event delivered more than once, including after restart.
2. **Out-of-order delivery:** later-observed events describe earlier valid-time facts.
3. **Clock skew:** source clocks differ within a declared bounded range; some cases exceed the bound.
4. **Retroactive correction:** a source corrects an earlier assertion after a decision has been considered.
5. **Retraction:** an assertion is withdrawn without a replacement.
6. **Contradictory sources:** two sources assert incompatible values for overlapping valid-time intervals.
7. **Correlated source error:** multiple records share a faulty upstream source or copied assertion; they must not count as independent corroboration.
8. **Partial side effect:** an action changes one required record but not another.
9. **Unavailable source:** a source is temporarily unavailable or returns an incomplete snapshot.
10. **Process restart:** projection and execution resume from persisted checkpoints with replayed messages.

The generator must expose each fault's prevalence and severity as configuration. Publish the full configuration and fixed random seeds.

## 5. Baselines and fairness

### B0 — Latest-write-wins

One current value per entity/field. The last received update overwrites prior values. No valid-time history or source lineage.

### B1 — Event-sourced projection

Append-only events and deterministic replay. Preserve event identity and ordering metadata, but do not use explicit source-dependency lineage to discount correlated assertions or reason about supersession beyond the baseline's declared event semantics.

### B2 — Bitemporal projection

Preserve valid time and transaction/observation time, with deterministic temporal queries. Do not add B3's explicit dependency graph and uncertainty-aware conflict policy.

### B3 — Provenance-aware temporal projection

Preserve event identity, source identity, valid time, observation time, dependency lineage, correction/retraction/supersession links and explicit unknown/conflicted states. Decisions must reference the exact evidence projection and policy version used.

All baselines receive identical observation streams, action policies, compute budgets and restart schedules. Each implementation must be reviewed for equivalent input coverage. Tuning is completed on development scenarios; the final test set is held out.

## 6. Decision and verification protocol

For each case:
1. Generate latent ground truth.
2. Generate observations and fault schedule from a frozen seed.
3. Feed the same observation stream to each baseline.
4. Ask each engine to evaluate a predefined action contract.
5. Record whether the engine acts, abstains, blocks or reports completion.
6. Apply the action to a separate simulator with controlled partial-failure behaviour.
7. Verify postconditions using an evaluator independent of the engine.
8. Deliver delayed corrections and remaining observations.
9. Replay/recover after configured process restarts.
10. Re-evaluate state and preserve the complete decision trace.

The executing engine must not be allowed to grade its own success. The evaluator must use the hidden ground truth and simulator state.

## 7. Metrics

Report per baseline, fault family and fault-combination stratum:

- **False-completion rate:** reported completed cases whose required ground-truth postconditions are not satisfied.
- **Invalid-action rate:** executed actions whose preconditions were false at execution time.
- **Missed-action rate:** eligible actions not taken within the defined deadline.
- **Abstention/block rate:** cases withheld due to uncertainty or conflict.
- **Unnecessary-block rate:** blocked cases for which ground truth shows the action was valid and sufficiently evidenced.
- **Evidence coverage:** fraction of decision-critical assertions linked to valid source and temporal references.
- **Correction propagation delay:** time from receipt of a correction to invalidation/re-evaluation of affected decisions.
- **Recovery correctness:** fraction of restart/replay cases that converge to the same valid state without duplicate side effects.
- **Decision latency and compute cost:** measured separately; include environment details.

Do not combine these into a single score. Safety, usefulness, speed and cost are distinct outcomes.

## 8. Statistical and reproducibility plan

- Freeze the generator, baseline implementations, metrics and analysis script before final evaluation.
- Use separate development and held-out seed ranges.
- Run enough independent cases to estimate the primary rates with useful uncertainty; determine sample size from a pilot and publish the calculation before the held-out run.
- Report raw numerators and denominators, confidence intervals and per-stratum results.
- Use paired comparisons because every baseline receives the same generated case.
- Report effect sizes and uncertainty, not only p-values.
- Publish all seeds, configurations, environment details, code commit and machine-readable raw results.
- Preserve failed runs and implementation defects; do not silently discard inconvenient cases.
- If a baseline is incomplete or unfairly implemented, stop and repair the protocol before interpreting results.

## 9. Threats to validity

- Synthetic business cases may not reflect the distribution or semantics of real finance and operations data.
- The generator may encode assumptions that favour B3.
- The baselines may be weaker than mature production implementations.
- Ground-truth evaluation may simplify ambiguous real-world authority and legal questions.
- Source reliability classes may be unrealistic or too easy to infer.
- A lower invalid-action rate may be achieved by excessive abstention.
- Results may depend on selected fault prevalence, workload size and recovery schedule.
- A benchmark improvement does not establish customer value or superiority over general-purpose AI systems.

Mitigations include adversarial review of the generator, independent baseline review, negative controls, fault-stratified reporting, held-out seeds and later replication on authorised de-identified operational traces.

## 10. Cross-disciplinary basis

This experiment composes ideas from established fields; it does not claim those fields as new:
- **Database theory:** bitemporal data, event sourcing, transaction and consistency semantics.
- **Distributed systems:** at-least-once delivery, idempotency, replay, clock uncertainty and crash recovery.
- **Knowledge representation:** provenance, contradiction, defeasible assertions and explicit unknown states.
- **Formal methods:** action preconditions, invariants, postconditions and independent runtime checks.
- **Control and decision theory:** decisions under partial observation, costs of false action and abstention.
- **Causal reasoning:** source dependency and correlated evidence must not be mistaken for independent confirmation.
- **Operations research:** balancing timely intervention against resource and oversight costs.

The contribution under test is the concrete operational mechanism and its measured behaviour under a declared fault model, not the multidisciplinary vocabulary.

## 11. Novelty review

No novelty claim is made at protocol registration. Before any claim, compare the implementation and semantics against:
- temporal database systems and bitemporal modelling;
- event sourcing and stream-processing systems;
- data lineage and provenance systems;
- truth-maintenance and belief-revision systems;
- process mining and operational workflow engines;
- runtime verification and proof-carrying execution;
- fault-tolerant distributed transaction and workflow systems.

A claim is admissible only if a precise mechanism or result is shown to differ from the closest prior art and survives independent comparison. Integration alone is not presumed novel.

## 12. Exit criteria

EXP-006 may advance from G0 to G1 only when:
- the four baseline contracts are precise and testable;
- generator invariants and fault semantics are documented;
- the evaluator is demonstrably isolated from engine inputs;
- a small reference implementation passes deterministic unit tests;
- the analysis plan and sample-size method are frozen.

It may advance to G2 only after the complete held-out experiment is executed and raw outputs are published. It may not be used to claim production reliability or commercial impact without G4 evidence.

## 13. Current status

See README.md and results/sensitivity.json for the executed reference implementation and exploratory synthetic runs. Protocol faults not implemented in the minimal reference generator (clock skew, retraction, partial side effect, unavailable source, process restart) remain unexecuted. The next deliverable is a held-out G2 protocol with complete fault coverage and an independently reviewed baseline suite. No novelty, superiority or production-reliability claim is supported.
