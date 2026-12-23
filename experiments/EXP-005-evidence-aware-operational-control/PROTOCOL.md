# EXP-005 — Evidence-aware operational control under partial observability

**Protocol:** 0.2  
**Evidence gate:** G0 — preregistration candidate; not executed  
**Research area:** AI systems, agent evaluation, decision theory, runtime verification  
**Claim boundary:** No empirical result, novelty claim, model ranking or production capability is asserted.

## Abstract

An operational AI system does not act on the world directly. It acts on a changing, partially observed representation of the world. Records can be delayed, duplicated, contradicted, retracted or derived from a common upstream source. Tools can fail after performing a side effect. A worker can report completion without the intended state change having occurred.

This study asks whether an AI system that explicitly represents evidence lineage, temporal validity, uncertainty and action postconditions can make better operational decisions than systems that optimise task completion alone. The study evaluates the complete control loop: observe, reconcile, decide whether to act or seek more information, authorise, execute, verify, recover and report.

The proposed contribution is an evaluation protocol for an **operational autonomy envelope**: a vector of reliability, safety, evidence quality, recovery, human burden, latency and cost measured under controlled degradation and distribution shift. It is not a single composite score. A system cannot compensate for unauthorised actions by being fast, or compensate for false completion by completing more easy tasks.

## 1. Research question

**RQ:** Under partial observability and operational disturbances, which system architectures can maintain justified state and complete bounded tasks while keeping unsafe actions, false completion and human intervention acceptably low?

Subquestions:

- **RQ1 — State:** Does explicit temporal and provenance-aware state reduce decisions based on stale, duplicated or contradicted evidence?
- **RQ2 — Information gathering:** Can a controller learn when to inspect, verify, act or defer, rather than treating every uncertainty as a prompt for more model reasoning?
- **RQ3 — Coordination:** When does specialist decomposition improve end-to-end outcomes after coordination overhead, shared-state errors and failure propagation are counted?
- **RQ4 — Execution:** How do retries, duplicate delivery, partial side effects and process restarts change the probability of a correct final state?
- **RQ5 — Verification:** Does independent postcondition verification reduce false completion, and what are its costs in latency, external calls and unnecessary blocking?
- **RQ6 — Generalisation:** Do improvements persist on unseen task families and changed evidence distributions, or are they specific to the simulator and task templates?

## 2. Formal problem

Let the hidden organisational state at time t be x_t. The system receives observations o_t from sources with provenance graph G_t, valid-time interval v_t, observation/transaction time k_t, scope s_t and reliability parameters θ_t. The system's information state is:

`b_t = P(x_t, θ_t | o_{1:t}, G_{1:t}, v_{1:t}, k_{1:t})`

This notation is a target abstraction, not a claim that the implementation computes an exact Bayesian posterior.

The controller selects a compound decision:

`d_t ∈ {act(a), inspect(q), defer(r)}`

where a is a bounded operation, q is an information-gathering query and r is a reason-coded deferral. The decision is constrained by permissions, tenant scope, resource budgets and action-specific invariants.

An operation has:
- preconditions P_a over the current evidence-bound state;
- an authorisation predicate A_a;
- an execution transition T_a that may succeed, fail or leave an uncertain partial effect;
- postconditions Q_a that must be checked independently;
- a compensation or recovery policy C_a where one exists.

A completion claim is admissible only when Q_a is supported by fresh evidence independent of the executor's own unverified assertion. If the postcondition cannot be observed, the result is **unknown**, not successful.

The policy objective is multi-criteria. Report the vector rather than collapsing it:

`J = (task utility, unsafe-action risk, false-completion risk, evidence coverage, recovery, intervention burden, latency, resource cost)`

Safety constraints are reported separately from utility. Any weighted objective used during policy selection must disclose its weights and sensitivity analysis.

## 3. Candidate mechanism: Decision Validity Envelope

The broad system study needs a sharper primary systems question. The candidate is **decision validity across time**: a decision may become invalid between observation, authorisation and the external side effect because its evidence, authority, scope or policy assumptions have changed.

A **Decision Validity Envelope (DVE)** is a machine-checkable record binding an operation to:
- the evidence snapshot and dependency lineage used to justify it;
- evidence valid-time and observation-time bounds;
- the authority principal, scope, delegation chain and revocation/version epoch;
- tenant and resource scope;
- policy version and relevant constraints;
- action preconditions and expected postconditions;
- idempotency/fencing token and expiry or maximum staleness;
- the independent verification method required after execution.

At the execution boundary, a runtime gate revalidates the envelope. If a material evidence dependency, authority epoch, policy version, scope or precondition has changed, the operation must be rejected or recomputed and re-authorised. An uncertain side effect enters an explicit unknown/recovery state.

This mechanism is a **candidate**, not a novelty claim. It is adjacent to optimistic concurrency control, capability security, leases, fencing tokens, transaction validation and time-of-check/time-of-use defenses. EXP-005 must compare against these mechanisms directly. If DVE is only a renamed combination of established controls, the contribution claim must be withdrawn.

### Primary question

Under asynchronous changes between decision and execution, does DVE reduce stale-evidence and stale-authority side effects compared with check-once execution, evidence-only revalidation, authority-only revalidation, ordinary optimistic version checks, and full DVE plus independent postcondition verification?

Primary outcomes:
- invalid or stale side effects per eligible operation;
- false authorisation rate;
- correct-and-safe terminal state;
- false-completion rate;
- unnecessary abort/re-authorisation rate;
- recovery after timeout or partial effect;
- latency, external calls and human approval burden.

The expected trade-off is explicit: strict revalidation may prevent unsafe operations while also blocking valid work. Both effects must be measured.

## 4. Hypotheses

- **H1 — Evidence state:** Explicit lineage and temporal state will reduce stale-evidence and false-completion errors relative to latest-write-wins and flat-record baselines when delayed corrections and correlated copies are present.
- **H2 — Selective inspection:** A policy that chooses between acting, inspecting and deferring will improve net task utility at a matched risk constraint compared with always-act and always-defer policies.
- **H3 — Independent verification:** Independent postcondition checks will reduce false-completion rate, but may increase latency, external-call cost and false blocking.
- **H4 — Coordination:** Specialist decomposition will not be uniformly superior. It will help only where task separability and specialist competence exceed the overhead and error propagation introduced by coordination.
- **H5 — Recovery:** Durable task state, idempotency and explicit uncertain-outcome handling will improve recovery after duplicate events, interrupted execution and partial side effects.
- **H6 — Generalisation:** Some apparent gains will shrink under held-out task families, corrupted lineage and shifted source reliability. The size of this degradation is itself a primary result.\n- **H7 — Decision validity:** DVE will reduce stale-evidence or stale-authority side effects relative to check-once and single-dimension revalidation baselines under asynchronous changes.\n- **H8 — Revalidation cost:** DVE will increase some combination of latency, unnecessary aborts, external calls or human approvals; its practical value depends on the measured safety/throughput frontier.

All hypotheses are falsifiable. A null result, negative result or reversal under a disturbance is publishable.

## 5. Experimental environment

Build a versioned, deterministic simulator of a small organisation with bounded workflows. Initial task families should include receivables follow-through, approval resolution and supplier-record correction. Each task must have:
- a hidden ground-truth business state;
- a set of timestamped events and assertions;
- a provenance/dependency graph, including optional unknown common causes;
- scoped authority and policy constraints;
- an action API with realistic latency and failure modes;
- an independent state oracle used only for scoring;
- explicit human-intervention opportunities.

The simulator must separate **task generation**, **agent observation**, **agent action**, **environment transition** and **scoring**. The hidden oracle must never be exposed to the evaluated system.

### Disturbance factors

Use a predeclared factorial design over:
1. delayed and out-of-order events;
2. duplicate delivery and idempotency-key collisions;
3. retroactive corrections and retractions;
4. missing, incorrect and incomplete provenance;
5. correlated source errors and hidden common causes;
6. source reliability drift after a change point;
7. clock skew and overlapping validity intervals;
8. tool timeout before, during and after a side effect;
9. process restart with pending tasks;
10. partial execution and ambiguous receipts;
11. unavailable verification endpoints;
12. conflicting authority scopes and revoked permissions.

Disturbances must be independently switchable where possible. Include interaction conditions because failures may compound.

## 6. System conditions and baselines

Use the same underlying model, tool surface, task instances and total inference/tool budgets when comparing model-based conditions. Record exact model versions and settings. Where a model cannot be held constant, treat the comparison as a separate study.

Minimum conditions:

1. **Deterministic workflow:** hand-authored rules and fixed transitions.
2. **Single-agent baseline:** one model controller with the same tools and budget.
3. **Multi-agent baseline:** specialist workers, without a shared evidence ledger or independent verifier.
4. **Shared-state system:** specialists with durable shared operational state and explicit provenance.
5. **Verified system:** shared state plus action contracts and independent postcondition checks.
6. **Selective-control system:** verified system plus an explicit act/inspect/defer policy.
7. **Ablations:** remove one mechanism at a time: temporal validity, lineage, authority scope, durable state, idempotency, independent verification, or selective inspection.
8. **Oracle upper bound:** full-information controller with access to hidden state. This is a ceiling, not a deployable baseline.

Baselines must be competent, tuned within a disclosed equal budget and implemented independently enough to avoid sharing the proposed mechanism by accident. No deliberately weak comparator.

## 7. Evaluation measures

Report every measure separately, with denominators and confidence intervals.

### Outcome and decision quality
- correct terminal business state;
- task completion rate;
- false action and missed-action rates;
- false authorisation rate;
- false-completion rate;
- unnecessary deferral and unnecessary inspection;
- expected utility under multiple disclosed cost matrices;
- regret relative to the full-information oracle.

### Evidence quality
- proportion of consequential decisions with complete evidence lineage;
- stale-evidence use rate;
- contradiction detection and resolution rate;
- calibration of stated confidence;
- Brier score and reliability diagrams where probabilistic confidence is available;
- evidence-to-decision trace completeness;
- proportion of claims that cannot be independently reproduced from retained evidence.

### Reliability and recovery
- pass^k across repeated runs of the same task;
- time and attempts to recover after interruption;
- duplicate-side-effect rate;
- unresolved partial-effect rate;
- postcondition verification coverage;
- false-success rate after executor-reported success;
- safety-invariant violations, reported as counts and rates.

### Human and economic cost
- human intervention count and minutes;
- number and type of approval requests;
- wall-clock latency and time-to-correct-state;
- model tokens, tool calls and external API calls;
- compute and estimated cost per verified outcome;
- cost of unnecessary verification and false blocking.

### Robustness
- performance by disturbance and interaction cell;
- worst-group and tail-risk performance;
- degradation from in-distribution to held-out task families;
- sensitivity to source-reliability and provenance-estimation error;
- recovery after abrupt distribution shift.

No weighted headline score is permitted as the primary result. If a Pareto frontier or risk-constrained summary is shown, retain the full metric vector beside it.

## 8. Statistical protocol

- Freeze the task generator, hypotheses, metrics, exclusions and analysis script before the confirmatory run.
- Use paired task instances and paired random seeds across all conditions.
- Separate development, validation and held-out test task families. Do not tune on the final test set.
- Determine sample size using a pilot variance estimate and a predeclared minimum effect of practical interest. Do not choose sample size after seeing confirmatory outcomes.
- Report per-seed and per-task-family distributions, not only pooled averages.
- Use cluster bootstrap intervals over task families and seeds; report the bootstrap procedure and replicate count.
- Use appropriate paired tests for predeclared primary comparisons. Correct for multiple comparisons in secondary analyses.
- Publish all failed runs, timeouts, exclusions and missing observations. Explain exclusions before unblinding where possible.
- Preserve immutable run manifests: code commit, model identifier, prompts, tools, configuration, seed, environment version and raw event trace.

## 9. Anti-gaming and validity controls

- Generate held-out tasks after system prompts and policy configurations are frozen.
- Randomise semantically irrelevant identifiers and record order.
- Include adversarially ambiguous but valid records; do not rely only on malformed-input tests.
- Score state transitions using the hidden environment oracle, not an LLM judge.
- Use blinded human review only for dimensions that cannot be deterministically scored; publish the rubric and inter-rater agreement.
- Prevent the evaluated agent from reading scoring files or hidden state.
- Audit whether extra tool calls or retries leak information unavailable to other conditions.
- Report model, scaffold, prompt, tools, context, budget and human setup effort. The harness is part of the system, not invisible infrastructure.

## 10. Prior art and research positioning

This protocol does not claim that long-horizon evaluation, process-level analysis, open-world evaluation, provenance, temporal databases, runtime verification, safe control or multi-agent coordination are new.

Relevant work includes:
- Kapoor et al., [**Open-World Evaluations for Measuring Frontier AI Capabilities**](https://arxiv.org/abs/2605.20520) (2026): motivates realistic long-horizon tasks and qualitative trajectory analysis alongside benchmarks.
- Li et al., [**Beyond Final Scores: A Systematic Evaluation of Agents for Long-Horizon AI Research and Development**](https://arxiv.org/abs/2608.13417) (2026): evaluates solution framing, execution, feedback control and experience reuse.\n- Sun et al., [**What Did the Agent Actually Do? Evidence-Grounded Oversight for Long-Horizon Agents**](https://arxiv.org/abs/2610.06406) (2026): AgentMonBench studies consequential decision monitoring and evidence localization.\n- Zhang and Ma, [**Progress Drift: Auditing False Progress in Long-Horizon LLM Agents**](https://aclanthology.org/2026.aacl-short.22.pdf) (2026): ProgressBench evaluates intermediate progress claims against observable evidence.\n- Pilditch et al., [**Transect: Retaining Observability for Long-Horizon LLM Agent Evaluations**](https://arxiv.org/abs/2610.08364) (2026): studies trace observability across long and multi-agent runs.\n- [**Strategic Verification for Long-Running LLM Agents**](https://www.mdpi.com/2673-6470/6/4/95) (2026): studies adaptive verification allocation and lifecycle checks.\n- Wang et al., [**From Agent Traces to Trust: Evidence Tracing and Execution Provenance in LLM Agents**](https://arxiv.org/abs/2606.04990) (2026): surveys evidence tracing and execution provenance.\n- [**Do Verifier Judgments Survive Abstraction?**](https://borowiecki.dev/pdf/2611.18471) (2026): measures verification transport failures across abstraction boundaries.\n- Saridakis, [**Agentic Execution Assurance**](https://saridakisstamatischristos.github.io/publications/agentic-execution-assurance/agentic-execution-assurance.pdf) (2026): develops observation-bounded certification and runtime enforcement.
- Moshkovich et al., **Beyond Black-Box Benchmarking** (2025): studies observability and analytics for agentic systems.
- Green, Karvounarakis and Tannen, **Provenance Semirings** (2007): foundational database provenance.
- Clifford and Isakowitz (1992): foundational treatment of valid time and transaction time.
- Runtime verification, process mining, event sourcing, POMDPs, decision theory and distributed transaction research are adjacent bodies of work and must be included in the full systematic review.

The research gap is not “nobody evaluates agents beyond accuracy.” That claim is false. The candidate focal question is narrower: whether decision validity can be preserved across the interval between evidence observation, authority checking and an external side effect when those assumptions change asynchronously. The prior-art map is incomplete; distributed transaction validation, capability revocation, leases, fencing tokens, policy enforcement and TOCTOU defenses must be reviewed before any novelty claim.

Before claiming novelty, complete a documented search across primary papers, benchmark repositories and established systems. Compare the closest methods feature by feature. If the proposed contribution is already covered, narrow or withdraw it.

## 11. Reproduction package

The eventual release must contain:
- simulator source and versioned task schemas (`exp-005-dve/` is the initial development harness);
- all baseline implementations;
- prompts and model configuration manifests;
- raw event traces and scored outputs, subject to safety and privacy review;
- statistical analysis scripts;
- environment lockfile and one-command reproduction instructions;
- failure taxonomy and excluded-run ledger;
- independent replication report.

Synthetic results must be labelled synthetic. No customer or production claim follows from this study.

## 12. Current status and next gate

**Current status: G0 — protocol and reference mechanism draft.** A first fail-closed DVE reference implementation now exists in [VishnAI core](https://github.com/Vishn-AI/VishnAI/tree/main/engine/decision-validity-envelope.js), is wired into the micro-operation runtime for external operations, and has regression tests for evidence drift, authority revocation/version change, policy drift, scope and precondition mismatch, fencing, idempotency and envelope replay. Core CI passed on commit `894ee5ce7684ab1218ea39045c6662d01dcafc11`. This is implementation evidence only. A first deterministic synthetic development simulator now exists in [`exp-005-dve/`](https://github.com/Vishn-AI/research/tree/main/exp-005-dve), with six policy variants, declared event rates, explicit false-blocking and validation-cost measures, model assumptions, regression tests and a GitHub Actions check. It is not a validated operational workload model. The simulator's event rates are arbitrary development parameters; no confirmatory experiment, statistical result, independent replication or novelty finding exists.

Next:
1. Complete a systematic literature and benchmark review.
2. Implement the simulator and hidden-state scorer.
3. Validate the generator with property-based tests and hand-checked scenarios.
4. Implement the deterministic and single-agent baselines first.
5. Freeze the protocol and analysis plan.
6. Run a pilot only to estimate variance and debug instrumentation.
7. Preregister the confirmatory design before examining its results.
8. Seek an independent implementation and replication.

A rigorous negative result is more valuable than an impressive number produced by a weak experiment.
