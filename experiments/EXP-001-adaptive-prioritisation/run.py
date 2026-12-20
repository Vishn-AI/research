#!/usr/bin/env python3
"""EXP-001 synthetic simulation: fixed vs adaptive operational prioritisation.

Python 3.11+, standard library only. This is a controlled mechanism simulation,
not a validated model of any real business.
"""
from __future__ import annotations
import argparse
import json
import math
import random
from pathlib import Path
from statistics import mean, pstdev

FEATURES = ("lateness", "value_exposure", "ownership_gap", "evidence_quality")
FIXED_WEIGHTS = (0.34, 0.24, 0.25, 0.17)
INITIAL_TARGET = (0.42, 0.18, 0.27, 0.13)
SHIFTED_TARGET = (0.18, 0.38, 0.14, 0.40)

def sigmoid(value: float) -> float:
    value = max(-30.0, min(30.0, value))
    return 1.0 / (1.0 + math.exp(-value))

def generate_case(rng: random.Random, phase: str):
    x = tuple(rng.random() for _ in FEATURES)
    weights = INITIAL_TARGET if phase == "initial" else SHIFTED_TARGET
    latent = sum(a * b for a, b in zip(x, weights))
    return x, int(latent >= 0.53)

def score(weights, x) -> float:
    return sigmoid(sum(w * v for w, v in zip(weights, x)))

def ndcg_at_k(items, k: int = 10) -> float:
    ranked = sorted(items, key=lambda item: item[0], reverse=True)[:k]
    ideal = sorted((label for _, label in items), reverse=True)[:k]
    def dcg(labels):
        return sum((2**label - 1) / math.log2(i + 2) for i, label in enumerate(labels))
    best = dcg(ideal)
    return dcg([label for _, label in ranked]) / best if best else 0.0

def precision_at_k(items, k: int = 10) -> float:
    ranked = sorted(items, key=lambda item: item[0], reverse=True)[:k]
    return sum(label for _, label in ranked) / max(1, len(ranked))

def brier(items) -> float:
    return mean((probability - label) ** 2 for probability, label in items) if items else 0.0

def update_logistic(weights, x, label: int, rate: float, max_delta=None) -> None:
    prediction = score(weights, x)
    for i, value in enumerate(x):
        delta = rate * (label - prediction) * value
        if max_delta is not None:
            delta = max(-max_delta, min(max_delta, delta))
        weights[i] += delta

def evaluate(weights, cases) -> dict[str, float]:
    scored = [(score(weights, x), label) for x, label in cases]
    return {"ndcg_at_10": ndcg_at_k(scored),
            "precision_at_10": precision_at_k(scored), "brier": brier(scored)}

def run_seed(seed: int, case_count: int, noise: float) -> dict:
    rng = random.Random(seed)
    fixed = list(FIXED_WEIGHTS)
    adaptive = [0.0] * 4
    guarded = [0.0] * 4
    initial = [generate_case(rng, "initial") for _ in range(case_count)]
    shifted = [generate_case(rng, "shifted") for _ in range(case_count)]
    for x, truth in initial:
        observed = truth if rng.random() >= noise else 1 - truth
        update_logistic(adaptive, x, observed, rate=0.12)
        update_logistic(guarded, x, observed, rate=0.12, max_delta=0.012)
    initial_metrics = {"phase": "initial", "fixed": evaluate(fixed, initial),
                       "adaptive": evaluate(adaptive, initial), "guarded": evaluate(guarded, initial)}
    stream, holdout = shifted[:case_count // 2], shifted[case_count // 2:]
    for x, truth in stream:
        observed = truth if rng.random() >= noise else 1 - truth
        update_logistic(adaptive, x, observed, rate=0.12)
        update_logistic(guarded, x, observed, rate=0.12, max_delta=0.012)
    shifted_metrics = {"phase": "shifted_holdout", "fixed": evaluate(fixed, holdout),
                       "adaptive": evaluate(adaptive, holdout), "guarded": evaluate(guarded, holdout)}
    return {"seed": seed, "noise": noise, "windows": [initial_metrics, shifted_metrics],
            "adaptive_weights": adaptive, "guarded_weights": guarded,
            "adaptive_l1_drift_from_fixed": sum(abs(a-b) for a,b in zip(adaptive,fixed)),
            "guarded_l1_drift_from_fixed": sum(abs(a-b) for a,b in zip(guarded,fixed))}

def aggregate(rows: list[dict]) -> dict:
    result = {}
    for phase_index, phase in enumerate(("initial", "shifted_holdout")):
        result[phase] = {}
        for policy in ("fixed", "adaptive", "guarded"):
            result[phase][policy] = {}
            for metric in ("ndcg_at_10", "precision_at_10", "brier"):
                values = [row["windows"][phase_index][policy][metric] for row in rows]
                result[phase][policy][metric] = {"mean": mean(values),
                    "population_sd": pstdev(values) if len(values) > 1 else 0.0}
    for key in ("adaptive_l1_drift_from_fixed", "guarded_l1_drift_from_fixed"):
        values = [row[key] for row in rows]
        result[key] = {"mean": mean(values), "population_sd": pstdev(values) if len(values)>1 else 0.0}
    return result

def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--seeds", type=int, default=30)
    parser.add_argument("--cases", type=int, default=500)
    parser.add_argument("--noise", type=float, default=0.15)
    parser.add_argument("--output", type=Path, default=Path("results.json"))
    args = parser.parse_args()
    if args.seeds < 2 or args.cases < 40 or not 0 <= args.noise < 0.5:
        parser.error("use --seeds >= 2, --cases >= 40 and --noise in [0, 0.5)")
    rows = [run_seed(seed, args.cases, args.noise) for seed in range(args.seeds)]
    result = {"experiment": "EXP-001", "protocol_version": "0.1", "data": "synthetic",
        "configuration": {"seeds": args.seeds, "cases_per_phase": args.cases, "feedback_noise": args.noise},
        "aggregate": aggregate(rows), "per_seed": rows}
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(result["aggregate"], indent=2))
    print(f"\nWrote {args.output}")

if __name__ == "__main__":
    main()
