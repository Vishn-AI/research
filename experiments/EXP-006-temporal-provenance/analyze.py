"""Post-pilot exploratory sensitivity analysis for EXP-006 (not preregistered)."""
import argparse
import json
import math
from pathlib import Path
from engine import generate_case, latest_write_wins, event_sourced, bitemporal, provenance_temporal

def wilson(successes: int, n: int, z: float = 1.959963984540054) -> list[float]:
    if n == 0:
        return [0.0, 0.0]
    p = successes / n
    denom = 1 + z * z / n
    centre = (p + z * z / (2 * n)) / denom
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / denom
    return [round(max(0.0, centre - half), 6), round(min(1.0, centre + half), 6)]

def mcnemar_exact_p(b_only: int, c_only: int) -> float:
    n = b_only + c_only
    if n == 0:
        return 1.0
    k = min(b_only, c_only)
    # exact two-sided binomial sign test, summing probabilities <= prob(k)
    def log_choose(nn: int, ii: int) -> float:
        return math.lgamma(nn + 1) - math.lgamma(ii + 1) - math.lgamma(nn - ii + 1)
    probs = [math.exp(log_choose(n, i) - n * math.log(2)) for i in range(n + 1)]
    threshold = probs[k] * (1 + 1e-12)
    log10_p = (math.log(min(1.0, sum(p for p in probs if p <= threshold))) / math.log(10)) if threshold > 0 else -9999
    val = math.exp(log10_p * math.log(10)) if log10_p > -700 else 0.0
    if val < 1e-300:
        return "< 1e-300"
    return round(val, 6) if val >= 1e-6 else float(f"{val:.3e}")

def project_all(case):
    return {
        "B0_latest_write_wins": latest_write_wins(case),
        "B1_event_sourced": event_sourced(case),
        "B2_bitemporal": bitemporal(case),
        "B3_provenance_temporal": provenance_temporal(case),
    }

def run_block(seed_start: int, cases: int, decision_time: int) -> dict:
    totals = {}
    preds_by = {}
    corr_visible = 0
    abstain_no_conflict = 0
    for seed in range(seed_start, seed_start + cases):
        base = generate_case(seed)
        from dataclasses import replace
        case = replace(base, decision_time=decision_time)
        if any(e.kind == "correction" and e.observed_time <= decision_time for e in case.observations):
            corr_visible += 1
        preds = project_all(case)
        preds_by[seed] = preds
        for name, pred in preds.items():
            acted = pred is not None
            wrong = acted and pred != case.ground_truth
            bucket = totals.setdefault(name, {"correct": 0, "invalid_action": 0, "false_completion": 0, "abstention": 0, "missed_action": 0})
            bucket["correct"] += int(acted and not wrong)
            bucket["invalid_action"] += int(wrong)
            bucket["false_completion"] += int(pred is True and case.ground_truth is False)
            bucket["abstention"] += int(not acted)
            bucket["missed_action"] += int(not acted)
    summary = {}
    for name, counts in totals.items():
        summary[name] = {
            "counts": counts,
            "rates": {k: round(v / cases, 6) for k, v in counts.items()},
            "wilson95": {
                "invalid_action": wilson(counts["invalid_action"], cases),
                "correct": wilson(counts["correct"], cases),
            },
        }
    paired = {}
    b3 = preds_by
    for other in ["B0_latest_write_wins", "B1_event_sourced", "B2_bitemporal"]:
        for metric, fn in [
            ("invalid_action", lambda pred, c: pred is not None and pred != c),
            ("correct", lambda pred, c: pred is not None and pred == c),
        ]:
            truths = {s: generate_case(s).ground_truth for s in range(seed_start, seed_start + cases)}
            b_only = sum(1 for s in b3 if fn(b3[s][other], truths[s]) and not fn(b3[s]["B3_provenance_temporal"], truths[s]))
            c_only = sum(1 for s in b3 if not fn(b3[s][other], truths[s]) and fn(b3[s]["B3_provenance_temporal"], truths[s]))
            paired[f"B3_vs_{other}__{metric}"] = {
                "b3_only": c_only, "other_only": b_only,
                "mcnemar_exact_p": mcnemar_exact_p(b_only, c_only),
            }
    return {
        "seed_start": seed_start, "cases": cases, "decision_time": decision_time,
        "correction_visible_fraction": round(corr_visible / cases, 6),
        "baselines": summary,
        "paired_b3_comparisons": paired,
    }

def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, default=Path("results/sensitivity.json"))
    args = parser.parse_args()
    payload = {
        "experiment": "EXP-006",
        "analysis_status": "post_pilot_exploratory_sensitivity_not_preregistered",
        "analysis_commit_note": "Exploratory analysis added after observing reference pilot; uses disjoint seed range 100000+ for scenario blocks.",
        "scenarios": {
            "decision_time_4_reference": run_block(100000, 10000, 4),
            "decision_time_6_corrections_visible": run_block(200000, 10000, 6),
        },
        "interpretation_boundary": [
            "Synthetic generator only; binary ground truth with four constructed sources.",
            "Sensitivity scenarios and decision_time=6 were specified after inspecting pilot code and pilot results; treat as hypothesis-generating, not confirmatory.",
            "B3 abstention is counted explicitly; lower invalid action is meaningless without abstention and missed action rates.",
        ],
    }
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(payload, indent=2) + "\n")
    print(json.dumps(payload, indent=2))

if __name__ == "__main__":
    main()
