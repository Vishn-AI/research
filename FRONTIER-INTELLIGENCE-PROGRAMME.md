# Frontier Intelligence Programme

**Programme ID:** VAI-FRONTIER  
**Version:** 0.1  
**Status:** Research agenda; no frontier-capability or parity claim is established  
**Last revised:** 2026-12-24

## 1. Mission

Develop and experimentally evaluate an independently engineered intelligence system capable of broad, reliable performance across language, mathematics, science, programming, abstract reasoning, knowledge work, planning, learning and research.

The long-term objective is to compete with leading general-purpose AI systems and contribute original results that advance the state of the art. This is a research objective, not a statement of current capability.

Sesha is Vishn's first application. It does not define the full scope of the intelligence programme. Business operations provide an initial environment in which evidence, state, decisions, execution and outcomes can be observed. The general intelligence programme must also investigate tasks outside that environment.

## 2. What counts as progress

Progress requires an operational capability definition, a competent baseline, held-out tasks, comparable tools and budgets, predeclared scoring, failure analysis, delayed retesting and independent review.

A fluent answer is not proof of reasoning. A stored example is not learning. A successful API call is not independent intelligence. A research proposal is not a discovery.

## 3. Capability map

| Domain | Operational capability | Required evidence |
|---|---|---|
| Language | Interpret instructions, resolve references, explain and generate structured text | Blind task accuracy, instruction adherence, factuality and calibration |
| Mathematics | Compute, derive, prove and detect invalid arguments | Exact answers, proof checking, counterexample detection and step validity |
| Science | Form hypotheses, reason from evidence and interpret experiments | Prediction accuracy, causal reasoning, uncertainty and reproducibility |
| Programming | Design, implement, debug and test software | Executable tests, hidden tests, security checks and regression rate |
| Abstract reasoning | Infer rules and transfer them to novel instances | Held-out compositional and distribution-shift tasks |
| Knowledge | Acquire, organise, retrieve and reconcile information | Provenance accuracy, retrieval precision, contradiction handling and temporal validity |
| Long-context work | Maintain relevant state across long tasks and documents | Recall, consistency, source attribution and context-budget efficiency |
| Planning | Decompose goals and adapt plans under constraints | Goal completion, resource use, replanning and failure recovery |
| Learning | Improve from instruction, feedback and experience | Pre/post tests, delayed retention, transfer and negative-transfer analysis |
| Multimodal | Interpret visual, audio or other structured inputs where supported | Modality-specific held-out evaluation and grounding |
| Tool use | Select tools, interpret results and recover from failures | End-to-end task success, tool correctness, permission compliance and verification |
| Research | Review prior work, form hypotheses, design and analyse experiments | Expert-reviewed novelty, methodological validity and independent replication |
| Reliability | Recognise uncertainty, abstain appropriately and correct errors | Calibration, selective risk, false-completion rate and robustness |

No single score may hide a severe failure in a critical domain.

## 4. Research questions

### RQ-F1 — Representation
Which internal representations support compositional generalisation, efficient updating, temporal consistency and reliable retrieval across different task families?

Candidate work includes structured symbolic state, typed relational memory, learned latent representations, hybrid representations and explicit provenance graphs.

### RQ-F2 — Reasoning
Can a system select and compose specialised reasoning procedures based on task structure, while preserving a trace that can be independently checked?

Candidate work includes program induction, search, constraint solving, proof construction, probabilistic inference and verifier-guided reasoning.

### RQ-F3 — Memory
What memory architecture best balances retention, retrieval, correction, compression, privacy and resistance to interference?

Candidate work includes episodic, semantic and procedural memory; temporal indexing; source lineage; contradiction management; retrieval policies; and forgetting mechanisms.

### RQ-F4 — Learning and transfer
Which forms of feedback produce durable capability improvements rather than short-lived answer imitation?

Candidate work includes supervised demonstrations, critique, contrastive examples, program induction, self-generated exercises, active learning, curriculum selection and delayed transfer tests.

### RQ-F5 — Planning and action
How can an intelligence system plan over long horizons while accounting for uncertain state, resource limits, tool failures and changing constraints?

Candidate work includes hierarchical planning, model-based control, search, causal models, receding-horizon planning and explicit recovery policies.

### RQ-F6 — Coordination
When does decomposition across specialised workers improve quality, cost and reliability compared with a competent monolithic baseline?

Candidate work includes task allocation, shared memory, communication protocols, disagreement resolution, coordination overhead and fault containment.

### RQ-F7 — Research capability
Can a system autonomously produce useful scientific work under external scrutiny, including literature review, hypothesis selection, experiment design, implementation, analysis and replication?

### RQ-F8 — Computational efficiency
Which architectural mechanisms improve capability per unit of compute, memory, latency and energy?

Candidate work includes adaptive computation, sparse retrieval, caching, selective search, modular execution and model/system scaling laws.

## 5. Architecture hypotheses

These are candidate hypotheses, not accepted conclusions.

- **H-F1:** Explicitly typed and provenance-bearing memory will reduce source-attribution and contradiction errors on tasks requiring temporal updates compared with unstructured conversation-history retrieval.
- **H-F2:** A verifier-guided reasoning controller will improve correctness on tasks with executable or formal checks, provided verifier cost and false acceptance are measured.
- **H-F3:** Learning through program induction and delayed transfer exercises will produce more durable procedural generalisation than storing teacher answers alone.
- **H-F4:** Selective specialist decomposition will outperform both a competent single-worker baseline and unconditional multi-agent delegation on some task classes, but not universally.
- **H-F5:** Adaptive allocation of search and computation will improve capability per unit cost without degrading worst-group reliability.

Each hypothesis must be narrowed to one experiment, with explicit alternatives, baselines, metrics and stopping rules.

## 6. Evaluation laboratory

The first shared implementation is the adapter-based runner in benchmarks/frontier-eval/runner.mjs.

It provides:
- A common adapter contract for systems under evaluation.
- Stable task identifiers and domain labels.
- Development, validation and holdout split metadata.
- Explicit holdout gating.
- Sequential task execution.
- Per-task output and failure records.
- Input/output SHA-256 hashes.
- Latency capture.
- A dependency-free test suite.

The runner does not score answers or establish capability. Next stages:

1. Versioned task-set manifests and dataset provenance.
2. Rubric and executable-verifier interfaces.
3. Blind evaluator labels separated from model identity.
4. Repeated-trial and sampling configuration.
5. Cost and resource accounting.
6. Statistical analysis and confidence intervals.
7. Contamination and memorisation checks.
8. Independent replication records.

### Comparison protocol

For every comparative evaluation, document exact model/system version, adapter and tool versions, instructions and prompts, sampling parameters, context and output limits, tools and permissions, time/token/compute budgets, retry policy, inclusion/exclusion rules, scoring rubric, date, environment and raw artefact hashes.

External models may be comparison systems. Their outputs must never be represented as Vishn's outputs or capabilities.

## 7. Learning laboratory

External systems may serve as teachers, critics or comparison baselines. Teacher contributions must be attributed and separated from Vishn's own implementation and evaluation.

Every learning cycle must preserve:
1. A pre-instruction baseline.
2. Teacher identity and model version, where available.
3. The question, lesson and source material.
4. Vishn's own implementation or explanation.
5. Immediate tests.
6. Delayed retention tests.
7. Transfer tests on unseen problems.
8. Negative-transfer and regression checks.
9. The exact capability claim supported by evidence.

Teacher access, provider terms, cost and availability are external dependencies. Never claim continuous learning when no scheduled process, compute or teacher access is active.

## 8. Research integrity and public claims

The programme will not claim to equal or surpass Claude, Kimi, GPT, Anthropic or another laboratory until a fair, sufficiently broad, independently inspectable comparison supports that claim.

A public claim must identify the capability and task distribution, comparison systems and versions, evaluation conditions, number of trials and uncertainty, results and failures, limits of generalisation, and independent review or replication status.

Novelty claims require a serious review of the closest prior work. Combining known techniques may be useful engineering, but it is not automatically a scientific contribution.

## 9. Programme stages

| Stage | Deliverable | Exit condition |
|---|---|---|
| F0 — Definitions | Capability taxonomy, task specifications and research questions | Terms and metrics are operational |
| F1 — Instrumentation | Adapter runner, task manifests, output store and rubric contracts | Reproducible runs and complete failure accounting |
| F2 — Baselines | Competent reference systems and initial domain datasets | Comparable baseline results with uncertainty |
| F3 — Mechanisms | Original architecture hypotheses and controlled prototypes | Ablations isolate the proposed mechanism |
| F4 — Generalisation | Held-out, transfer and distribution-shift evaluations | Gains persist beyond development tasks |
| F5 — Replication | Independent rerun or implementation | Findings survive independent scrutiny |
| F6 — Research output | Technical report, code and reproducibility package | Public claims match the evidence |

## 10. Immediate priorities

1. Complete and test the adapter-based evaluation runner.
2. Define initial task sets for mathematics, programming, scientific reasoning, language and structured knowledge.
3. Establish a baseline matrix before making architecture-level superiority claims.
4. Connect the learning laboratory to delayed and transfer evaluation.
5. Select one architecture hypothesis for a controlled experiment.
6. Keep Sesha's operational evidence programme running as a separate applied research track.

## 11. Current status and limitations

As of this version:
- Vishn has an existing model-free operational reasoning and orchestration codebase.
- The current Sesha runtime is specialised for bounded business-operations workflows.
- The repository contains teacher-training and research-coordination components, but these do not establish frontier-level general capability.
- The new evaluation runner records adapter outputs and execution metadata; it does not yet provide validated domain benchmarks, scoring or comparative results.
- No evidence currently establishes parity with leading general-purpose systems.
- No claim of surpassing existing AI laboratories is made.

The programme exists to create the evidence needed to make those questions answerable.

**Research principle:** The ambition is unrestricted. The claims are evidence-bounded.
