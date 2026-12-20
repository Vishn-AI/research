# EXP-001 — Adaptive prioritisation under changing operational conditions

**Status:** Executable protocol scaffold. No result is claimed.  
**Version:** 0.1  
**Task:** Rank operational cases by expected urgency using structured evidence and noisy operator feedback.

## Question

Can a simple feedback-adaptive prioritisation policy improve held-out ranking quality over a fixed deterministic baseline when operating conditions change, without becoming unstable under noisy feedback?

## Hypotheses

- **H1:** After a distribution shift, the adaptive policy will achieve higher held-out NDCG@10 than the fixed baseline once it receives sufficient feedback.
- **H2:** Under noisy feedback, the adaptive policy may degrade; the experiment measures the noise level at which adaptation ceases to help.
- **H3:** A guardrail that limits each update will reduce ranking volatility, potentially at the cost of slower recovery.

These are hypotheses, not findings.

## Experimental design

A deterministic generator creates cases with four observable features: lateness, value exposure, ownership gap and evidence quality. A latent utility function assigns synthetic target relevance. The target function changes between initial and shifted phases. Feedback is sampled with configurable label noise.

Three policies are compared:
1. **Fixed:** a predeclared weighted score.
2. **Adaptive:** online logistic regression updated from feedback.
3. **Guarded adaptive:** the same update with bounded per-step weight changes.

The generator, latent target and policies are explicit. This is a mechanism simulation, not a model of any specific company or validated business dataset.

## Metrics

- NDCG@10: ranking quality for the top ten cases.
- Precision@10: fraction of top-ten cases above the relevance threshold.
- Brier score: probability-quality measure after mapping scores to probabilities. Calibration is not assumed.
- Weight drift: L1 change in adaptive policy weights.
- Rank churn: reserved for a later protocol revision; not yet implemented or reported.

Report results over multiple seeds and noise levels. Do not select a single favourable seed.

## Reproduction

Requires Python 3.11 or later; standard library only.

    python -m unittest -v
    python run.py --seeds 30 --cases 500 --noise 0.15 --output results.json
    python run.py --seeds 30 --cases 500 --noise 0.30 --output results-noisy.json

Run from this directory. The script prints an aggregate summary and writes per-seed results to the requested JSON file.

## Interpretation limits

- Data are synthetic and generated from a known latent function.
- Feedback is simulated, not collected from operators.
- The adaptive policy is a small online logistic model, not Vishn's production runtime.
- No result establishes revenue impact, general intelligence, autonomy or superiority over commercial systems.
- Results are sensitive to the generator, target function, update rate and evaluation split.

A positive result supports only the narrow claim that the tested adaptation rule performed better under this simulation. Replication on independently sourced, governed data would be needed before broader claims.
