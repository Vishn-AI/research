# Vishn AI Research Programme

**Version:** 1.0  
**Status:** Active programme; EXP-005 is at G0 protocol stage.  
**Scope:** AI systems for business operations.

## 1. Central problem

A business is a partially observed, changing system. Its state is distributed across records, people, software, commitments and external events. An AI system that acts on this environment must do more than produce plausible language: it must preserve the basis for its beliefs, decide under uncertainty, respect authority, coordinate bounded work, handle partial execution and verify the consequences.

**Programme question:** Can an AI system maintain a revisable, evidence-grounded operational state and use it to complete bounded work with measurable reliability, safety, recovery and economic value?

This is a research question, not a claim that Vishn has solved it.

## 2. Scientific thesis

The programme tests whether operational intelligence is better understood as a closed-loop control problem over partially observed organisational state than as a sequence of isolated prompt-response tasks.

A system's operational information state should distinguish:
- observations and their provenance;
- assertions and verified facts;
- valid time and observation/transaction time;
- authority, scope and revocation;
- assumptions, forecasts and unresolved contradictions;
- commitments, decisions and permitted actions;
- execution attempts, partial effects and verified outcomes;
- uncertainty and unavailable information.

A controller should be able to choose among acting, gathering information, requesting authorisation and deferring. A worker's completion message is not proof of an external state transition. A postcondition requires independent evidence.

No claim is made that these components are individually new. The research task is to identify, implement and test specific mechanisms against the closest prior methods.

## 3. Research questions

### RQ1 — Operational state under partial observability
Which state representations preserve temporal validity, provenance, authority, uncertainty and correction without making reconciliation prohibitively expensive?

### RQ2 — Evidence and information acquisition
When should a system act on current evidence, gather more information, seek human authorisation or defer? How do dependency errors and source drift change that decision?

### RQ3 — Coordination and decomposition
Under what conditions does specialist decomposition improve task quality, reliability or cost relative to a competent single-agent and deterministic baseline? When does coordination make outcomes worse?

### RQ4 — Execution semantics
How should an operational controller behave under duplicate delivery, retries, timeouts, process restarts, partial side effects and ambiguous receipts?

### RQ5 — Verification and accountability
What independent evidence is sufficient to establish an action's postconditions? How should systems represent unknown outcomes and recover without falsely declaring success?

### RQ6 — Adaptation
Can policy adaptation improve performance on changed conditions while preserving safety constraints, calibration, rollback and a stable incumbent?

### RQ7 — External validity
Do measured gains survive held-out workflow families, realistic data imperfections and governed operational use?

## 4. Unified system abstraction

Let x_t denote hidden organisational state. The system receives observations o_t with source, scope, temporal context and dependency lineage. It maintains an information state b_t, makes a decision d_t, and may execute an intervention a_t.

The operational cycle is:

`observe → reconcile → estimate state → decide → authorise → plan → execute → verify → record outcome → adapt`

Each transition must be durable, typed and auditable. The system must represent uncertainty rather than silently converting unknown into false, healthy or complete.

For each action class, define preconditions, authority predicates, resource limits, expected postconditions, verification methods and recovery/compensation semantics. Irreversible actions require stronger authorisation and verification than reversible ones.

The system objective is multi-criteria. Safety, correctness, evidence quality, recovery, latency, human burden and resource cost must remain separately visible. A single weighted score can conceal unacceptable safety regressions.

## 5. Research tracks

1. **State, memory and provenance:** event sourcing, temporal databases, knowledge representation, provenance, uncertainty and process mining.
2. **Decision and control:** Bayesian decision theory, partially observable control, robust optimisation, information acquisition and constrained policies.
3. **Coordination:** multi-agent planning, task allocation, distributed state, leases, dependency graphs and fault tolerance.
4. **Execution and verification:** transaction semantics, idempotency, design-by-contract, temporal logic, runtime verification and recovery.
5. **Adaptation:** online learning, change-point detection, safe policy improvement, shadow evaluation, drift detection and rollback.
6. **Evaluation science:** benchmark design, open-world tasks, repeated-trial reliability, process traces, causal ablations, uncertainty and external validity.
7. **Operational economics:** human intervention, time-to-resolution, cost per verified outcome and measurable workflow impact.

Tracks must converge on shared task definitions and system interfaces. A taxonomy of disciplines is not itself a contribution.

## 6. Current work

- **EXP-001 — Adaptive prioritisation:** initial protocol and implementation; requires stronger evaluation under distribution shift and feedback bias.
- **EXP-002 — Evidence-bound decisions:** executed synthetic mechanism study. It demonstrates a trade-off under a known-authority generator; it does not establish production reliability.
- **EXP-003 — Bitemporal authority:** executed semantic study over six constructed histories. It demonstrates temporal counterexamples, not statistical superiority.
- **EXP-004 — Correlated evidence:** executed synthetic mechanism study. It demonstrates the effect of known source-copying structure under a binary generator; it does not solve unknown lineage.
- **EXP-005 — Decision validity across the validation-to-effect gap:** G0 formalisation and simulator development. An earlier deterministic synthetic mechanism harness and unit tests exist. It does not yet schedule changes between final validation and effect or model target-side atomic commit. It is not calibrated to production traces; no confirmatory result has been produced.

The current EXP-005 working paper formalises the interval between final validation and an external effect, distinguishes observational revalidation from target-enforced conditional commit, fencing, idempotency and postcondition verification, and proposes falsifiable hypotheses. The existing simulator does not yet model that timing gap. The paper does not claim novelty or report empirical findings. Read [The validation-to-effect gap in agentic operations](research-notes/2026-12-28-validation-to-effect-gap.md).\n\nThe experiment index and exact evidence boundaries are maintained in the repository README.

## 7. Required baselines

Depending on the task, compare against:
- deterministic rules and conventional workflow automation;
- latest-write-wins and ordinary event-sourced projections;
- bitemporal state without explicit dependency lineage;
- authority-only and flat-record aggregation;
- a competent single-agent controller;
- specialist decomposition without shared state;
- specialist decomposition with shared state but no independent verification;
- verified and selective-control variants;
- the incumbent Vishn implementation;
- an oracle/full-information upper bound, clearly labelled as non-deployable.

Baselines must be competent, tuned under a disclosed budget and given comparable tools and information. Weak baselines invalidate the comparison.

## 8. Evaluation beyond one score

Report separate measures for:
- terminal state correctness and task completion;
- false authorisation, invalid action and missed-action rates;
- false completion and postcondition verification coverage;
- evidence lineage completeness, stale-evidence use and contradiction handling;
- confidence calibration and decision regret;
- pass^k and repeated-trial consistency;
- partial-effect, duplicate-side-effect and recovery rates;
- worst-group and tail-risk performance;
- human intervention minutes and approval burden;
- latency, tool calls, tokens and cost per verified outcome;
- generalisation to held-out workflows and changed evidence distributions.

No weighted headline score may hide safety or reliability failures. Report uncertainty, denominators, failures and missing runs.

## 9. Evidence gates

- **G0 — Specification:** prior art, task, assumptions, hypotheses and frozen protocol.
- **G1 — Implementation:** executable code, tests, schemas and reproducible environment.
- **G2 — Controlled evaluation:** competent baselines, repeated trials, uncertainty and error analysis.
- **G3 — Independent replication:** independent rerun or implementation.
- **G4 — Operational validation:** governed use and independently verified outcomes.
- **G5 — Public claim:** statements bounded by the evidence established.

A passing unit test is not scientific validation. A synthetic experiment is not customer evidence. A successful demonstration is not proof of autonomy.

## 10. Literature and novelty discipline

Relevant adjacent work includes open-world evaluation of frontier capabilities, long-horizon agent process evaluation, agent observability, provenance theory, bitemporal databases, runtime verification, process mining, POMDPs, decision theory, multi-agent systems and distributed transactions.

The programme explicitly builds on existing work. For each proposed contribution:
1. define it in one falsifiable sentence;
2. search primary papers, benchmarks and mature systems using adjacent terminology;
3. identify the closest prior methods;
4. reproduce or formally analyse the strongest comparator;
5. state the exact difference in assumptions, mechanism or measured outcome;
6. withdraw or narrow novelty claims when the distinction is only integration or terminology.

## 11. Publication and integrity

Every publication includes question, hypotheses, prior art, formal model, protocol, implementation, baselines, metrics, statistical plan, results, uncertainty, failure analysis, limitations and reproduction instructions.

Publish negative results and protocol deviations. Do not fabricate citations, experiments, authorship, customers or performance. Do not claim superiority over Anthropic or another laboratory without a fair and reproducible comparison. Research must be judged by the work, not by promotional language.

Public research must remain independently intelligible and must respect the repository's public research boundary.


## 12. Current focal question: decision validity across time

The programme's broad operational-control question is being narrowed to a concrete candidate: **can a system preserve the validity of a decision between observing evidence, checking authority and causing an external side effect when the underlying conditions can change asynchronously?**

The candidate mechanism is the **Decision Validity Envelope (DVE)**. It binds an operation to its evidence snapshot and dependency lineage, temporal bounds, authority and revocation epoch, scope, policy version, action preconditions, idempotency/fencing token, expiry and independent verification plan. A runtime gate revalidates the envelope at the execution boundary and rejects or re-authorises stale decisions.

This is not yet a novelty claim. It overlaps conceptually with transaction validation, optimistic concurrency control, capability security, leases, fencing tokens, policy enforcement and TOCTOU mitigation. The targeted review in [research-notes/2026-12-23-decision-validity-prior-art.md](research-notes/2026-12-23-decision-validity-prior-art.md) identifies current agent-evaluation work that already covers evidence-grounded oversight, progress faithfulness, trace observability, adaptive verification and execution assurance.

The primary experiment must compare check-once execution, evidence-only revalidation, authority-only revalidation, ordinary version checks and DVE plus independent postcondition verification. It must measure stale side effects and false authorisation alongside false blocking, unnecessary re-authorisation, recovery, latency and human burden. If DVE is only a renamed combination of established mechanisms, the novelty claim will be withdrawn.

**Status remains G0.** The targeted prior-art review is incomplete; no simulator, confirmatory result, independent replication or superiority claim is asserted.
