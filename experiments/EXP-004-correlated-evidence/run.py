"""Synthetic study of correlated operational evidence.

This is a mechanism simulation, not a customer dataset or a production policy.
"""
from __future__ import annotations

import argparse
import json
import random
from collections import Counter
from statistics import mean, pstdev

GROUP_SIZES = (6, 2, 1)
ERROR_RATE = 0.22


def _flip(value: bool, probability: float, rng: random.Random) -> bool:
    return not value if rng.random() < probability else value


def make_case(rng: random.Random, rho: float) -> tuple[bool, list[dict]]:
    """Create three independent upstream signals and nine downstream reports.

    Reports in one provenance group copy their group's upstream signal with
    probability rho; otherwise they independently sample a fresh noisy signal.
    """
    truth = bool(rng.getrandbits(1))
    reports: list[dict] = []
    for group, size in enumerate(GROUP_SIZES):
        upstream_signal = _flip(truth, ERROR_RATE, rng)
        for source_index in range(size):
            value = upstream_signal if rng.random() < rho else _flip(truth, ERROR_RATE, rng)
            reports.append({
                "value": value,
                "group": group,
                "source": f"g{group}-s{source_index}",
                "authority": 100 - (group * 10) - source_index,
            })
    return truth, reports


def predict_flat_majority(reports: list[dict]) -> bool:
    positives = sum(bool(item["value"]) for item in reports)
    return positives * 2 >= len(reports)


def predict_group_balanced(reports: list[dict]) -> bool:
    """One vote per declared upstream provenance group."""
    by_group: dict[int, list[dict]] = {}
    for item in reports:
        by_group.setdefault(int(item["group"]), []).append(item)
    group_votes = []
    for items in by_group.values():
        values = [bool(item["value"]) for item in items]
        if sum(values) * 2 == len(values):
            selected = max(items, key=lambda item: (item["authority"], item["source"]))
            group_votes.append(bool(selected["value"]))
        else:
            group_votes.append(sum(values) * 2 > len(values))
    return sum(group_votes) * 2 > len(group_votes)


def predict_authority(reports: list[dict]) -> bool:
    selected = max(reports, key=lambda item: (item["authority"], item["source"]))
    return bool(selected["value"])


POLICIES = {
    "flat_majority": predict_flat_majority,
    "group_balanced": predict_group_balanced,
    "highest_authority": predict_authority,
}


def evaluate(*, seeds: int = 100, cases: int = 1000,
             correlations: tuple[float, ...] = (0.0, 0.5, 1.0)) -> dict:
    if seeds < 1 or cases < 1:
        raise ValueError("seeds and cases must be positive")
    if any(not 0 <= rho <= 1 for rho in correlations):
        raise ValueError("correlations must be between 0 and 1")

    output = {"protocol": "EXP-004-v0.1", "seeds": seeds,
              "cases_per_seed": cases, "group_sizes": GROUP_SIZES,
              "within_group_copy_probability": {}}
    for rho in correlations:
        per_seed = {name: [] for name in POLICIES}
        for seed in range(seeds):
            rng = random.Random(40_004 + seed)
            correct = Counter()
            for _ in range(cases):
                truth, reports = make_case(rng, rho)
                for name, policy in POLICIES.items():
                    correct[name] += policy(reports) == truth
            for name in POLICIES:
                per_seed[name].append(correct[name] / cases)
        output["within_group_copy_probability"][str(rho)] = {
            name: {"accuracy_mean": round(mean(values), 6),
                   "accuracy_sd": round(pstdev(values), 6)}
            for name, values in per_seed.items()
        }
    return output


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--seeds", type=int, default=100)
    parser.add_argument("--cases", type=int, default=1000)
    parser.add_argument("--output", default="results.json")
    args = parser.parse_args()
    result = evaluate(seeds=args.seeds, cases=args.cases)
    with open(args.output, "w", encoding="utf-8") as handle:
        json.dump(result, handle, indent=2)
        handle.write("\n")
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
