# VISHN-R001 — Verified Intervention-Based Self-Correction

**Status:** G1 implementation candidate; synthetic environment only  
**Question:** Can an operational controller improve its intervention policy by retaining only corrections supported by independently observed postconditions?  
**Scope:** A deliberately small, fully inspectable causal-control benchmark. This is not a claim of general intelligence, consciousness, autonomous scientific discovery, or novel causal inference.

## Hypothesis

On a stationary environment with recurring observable symptoms and a finite set of interventions, a controller that:
1. tries bounded interventions,
2. observes an outcome through a verifier that does not reveal the hidden cause,
3. stores a symptom-to-intervention association only after verified recovery, and
4. reuses that association on later occurrences,

will improve recovery rate and reduce intervention count relative to a fixed one-shot policy.

The hypothesis is falsified if the correction policy does not improve recovery, fails to reduce intervention cost after the initial exploration period, or stores associations without a passing postcondition.

## Environment

The simulator contains three recurring symptoms and three interventions. A hidden, fixed permutation maps each symptom to its effective intervention. The controller sees the symptom and a binary postcondition result. It does not receive the hidden mapping or cause label. A successful intervention clears the symptom; an unsuccessful intervention does not.

The environment is intentionally simple. It isolates feedback-based policy correction from language generation, external tools, and model quality.

## Conditions

- **Fixed baseline:** one predeclared intervention per symptom, no learning.
- **Verified correction:** bounded intervention search; cache an association only after the independent postcondition verifier confirms recovery.
- **Random baseline:** one randomly selected intervention per occurrence, no learning.

All conditions receive the same task sequence and action budget. The experiment uses deterministic seeded permutations and reports per-seed results.

## Metrics

- Recovery rate per episode.
- Mean interventions per episode.
- Verified corrections stored.
- Unverified updates (must remain zero).
- Early-versus-late intervention cost for the correction policy.

Do not collapse recovery and cost into one score. A policy that always recovers by trying every action is not necessarily efficient.

## Reproducibility

Run:

```bash
npm test
node VISHN-R001/run.mjs --seeds=30 --episodes=300
```

The runner emits JSON with configuration, seed-level measurements, aggregate means and the evidence boundary. No result should be copied into public research claims without reviewing the generated artefact and its limitations.

## Failure analysis and limitations

- The environment is stationary and has only three actions.
- Symptoms are perfectly observable and the verifier is noiseless.
- There are no confounders, delayed effects, partial recovery, action side effects, adversarial inputs, or distribution shifts.
- The hidden mapping is a simulator property, not a learned scientific model of a real system.
- Repeated exposure makes lookup-table learning unusually favourable.
- This benchmark does not compare against competent model-based control, Bayesian experimental design, contextual bandits, causal discovery, or established reinforcement-learning methods.
- The verifier is independent of the controller's stored association, but it shares the same synthetic environment.
- No generalisation beyond this generator is established.

## First reproducible run — 2026-12-26

The registered CI evaluation completed **30 seeds × 300 episodes = 9,000 episodes**.

| Condition | Mean recovery rate | Mean interventions per episode |
|---|---:|---:|
| Fixed one-shot policy | 14.31% | 1.0000 |
| Random one-shot policy | 33.74% | 1.0000 |
| Verified correction | 100.00% | 1.0124 |

The correction policy stored three associations per run after verified postconditions, recorded zero unverified updates, and reduced mean intervention cost from 1.0249 in the first half to 1.0000 in the second half.

**Interpretation:** In this exact simulator, bounded trial-and-verification plus caching recovered all generated episodes with a small exploration cost. The result is not evidence of general causal reasoning. The fixed baseline is a simple one-shot mapping, the environment is stationary and noiseless, and no held-out generator or real-world system was tested. No confidence interval or significance claim is reported.

Reproducibility record: [GitHub Actions run 51937751925](https://github.com/Vishn-AI/research/actions/runs/51937751925). The run contains the archived `vishn-r001-report` artifact (90-day retention).

## Evidence gate

**G1 synthetic evaluation completed.** G2 requires a pre-registered extension with noisy and non-stationary dynamics, confounding, delayed effects, stronger baselines, held-out generators, uncertainty estimates, and ablation tests. G3 requires an independent implementation or rerun. Until then, report only software behaviour on this simulator.
