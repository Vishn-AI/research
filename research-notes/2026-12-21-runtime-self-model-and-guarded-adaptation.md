# Runtime self-model and guarded adaptation — engineering/research boundary

**Date:** 2026-12-21  
**Status:** Implemented primitives with unit tests committed; not independently executed in this environment; no scientific result claimed.

## Why this work exists

The previous public research record described operational state, specialist coordination, evidence and verification, but did not expose a precise machine-readable account of the system's own installed capabilities and observed health. It also did not define a safe boundary between adaptation proposals and live policy mutation.

This entry records an engineering increment and the research questions it creates. It is not evidence of consciousness, general intelligence, autonomous self-improvement or novelty.

## Established prior work

Self-adaptive software systems and feedback-based adaptation are established research areas. Weyns et al. survey formal methods for self-adaptive systems (2012); the later survey *Formal Verification approaches of Self-adaptive Systems* reviews verification techniques and open challenges (2019). The reference control-process literature explicitly links goal identification, control strategy design, verification and validation. Industry research also documents real deployment motivations and risks for self-adaptation.

Runtime verification under changing requirements is also established: Carwehl et al. (2023) study changing temporal properties while preserving monitoring state. Taleb, Hallé and Khoury (2023) survey uncertainty in runtime verification, including incomplete and imprecise event traces. Certification literature stresses that proof over an abstract model must still be validated against the real environment.

Sources:
- Weyns et al., *A Survey of Formal Methods in Self-Adaptive Systems* (2012), DOI: https://doi.org/10.1145/2347583.2347592
- *Formal Verification approaches of Self-adaptive Systems* (2019), DOI: https://doi.org/10.1016/j.procs.2019.09.357
- Weyns et al., *Control Strategies for Self-Adaptive Software Systems* (2017), DOI: https://doi.org/10.1145/3024188
- Weyns et al., *Self-Adaptation in Industry: A Survey* (2022), https://arxiv.org/abs/2211.03116
- Carwehl et al., *Runtime Verification of Self-Adaptive Systems with Changing Requirements* (2023), https://arxiv.org/abs/2303.16530
- Taleb, Hallé and Khoury, *Uncertainty in Runtime Verification: A Survey* (2023), DOI: https://doi.org/10.1016/j.cosrev.2023.100594
- *Towards a Framework for Certification of Reliable Autonomous Systems* (2020), DOI: https://doi.org/10.1007/s10458-020-09487-2

## Implemented engineering model

### Runtime self-model

The exported function `buildSelfModel(input)` returns a structured record:
`S = (C, H, B, t, P)), where:
- (C) is the declared capability set with status and implementation evidence;
- (H) is the supplied component-health observation set;
- (B) is the set of unavailable, degraded, unknown or failed capability/health identifiers;
- (t) is the generation timestamp;
- (P) is the reporting policy: only supplied declarations and observations are asserted.

Unknown health remains `not_observed`; it is never silently upgraded to healthy. The default capability manifest explicitly marks general-purpose language intelligence, connected external execution and continuous online learning as unavailable.

This is operational introspection, not subjective awareness or consciousness.

### Guarded adaptation

The exported function `proposeSafeAdaptation(input)`:
1. admits only outcomes marked independently verified, directly attributable, carrying an evidence reference and a valid score;
2. constructs a bounded candidate threshold from the medians of successful and unsuccessful training scores;
3. evaluates the candidate on a separate holdout set;
4. reports acceptance/rejection and limitations;
5. never mutates the live policy.

For score (x in [0,1]), threshold (	heta), and label (y in {0,1}), the current simple holdout utility is:
[
U(	heta;D)=rac{1}{|D|}sum_{(x,y)in D}mathbf{1}[mathbf{1}(xgeq	heta)=y].
]
A candidate is surfaced only if (U(	heta';D_{holdout})-U(	heta;D_{holdout})geqdelta), subject to sample and step bounds.

This is a transparent baseline heuristic, not a causal learning algorithm, not a proof of generalisation and not a production policy update. The median-based threshold can be unstable, class imbalance can distort accuracy, and a holdout can be contaminated or unrepresentative.

## Files

Core implementation:
- `VishnAI/engine/self-model.js`
- `VishnAI/engine/adaptation.js`
- `VishnAI/core/index.js`

Tests:
- `VishnAI/tests/self-model.test.js`
- `VishnAI/tests/adaptation.test.js`

The package test command includes both suites.

## Hypotheses and next falsifiable tests

**H1 (unverified):** An explicit self-model that distinguishes implemented, partial, unavailable and unobserved capabilities will reduce unsupported capability claims in system-generated responses and operational reports.

Test: inject capability-manifest drift and stale health probes; measure unsupported-claim rate, stale-status rate and time to detect a disabled dependency. Compare against static README-only capability descriptions.

**H2 (unverified):** Requiring verified, attributable outcomes plus a separate holdout will reduce unsafe policy promotion compared with updating from all observed outcomes.

Test: compare (a) naive online threshold updates, (b) verified-only updates without holdout, and (c) verified-only bounded candidate plus holdout. Inject mislabeled outcomes, correlated errors, delayed corrections, distribution shift and class imbalance. Measure false promotion, decision utility, adaptation delay, rollback frequency and calibration. Include a fixed policy baseline.

**H3 (unverified):** Candidate-policy shadow evaluation and explicit rollback can support bounded adaptation without silently changing live operational behaviour.

Test: run candidate and incumbent policies in parallel on the same replay stream, then use a predeclared promotion rule. Measure divergence, safety-constraint violations, utility and rollback correctness.

## Limitations and blockers

- These functions do not introspect arbitrary process internals; health and capability declarations are supplied by the runtime caller.
- No live workspace connector, production telemetry or external action executor is wired by this increment.
- The adaptation heuristic is intentionally narrow and does not learn a world model or modify code.
- Tests are committed, but GitHub reported no workflow runs for the latest push commit at inspection time. CI status is therefore unverified.
- No customer deployment, real-world performance, original theorem or architectural novelty is claimed.

## Decision

Keep this work internal to the core and research repositories. Do not publish it as a public scientific breakthrough or update website claims until the tests run in CI, the self-model is wired to actual runtime probes, and the adaptation comparison is executed against meaningful baselines under adversarial data conditions.
