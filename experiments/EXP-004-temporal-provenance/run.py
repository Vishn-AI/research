"""Run the EXP-004 reference pilot and emit machine-readable results."""
import argparse
import json
from pathlib import Path
from engine import run_suite

def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--cases", type=int, default=1000)
    parser.add_argument("--seed-start", type=int, default=0)
    parser.add_argument("--output", type=Path, default=Path("results/pilot.json"))
    args = parser.parse_args()
    if args.cases < 1:
        parser.error("--cases must be positive")
    totals = run_suite(range(args.seed_start, args.seed_start + args.cases))
    rates = {name: {metric: count / args.cases for metric, count in metrics.items()}
             for name, metrics in totals.items()}
    payload = {
        "status": "pilot",
        "cases": args.cases,
        "seed_start": args.seed_start,
        "seed_end_exclusive": args.seed_start + args.cases,
        "counts": totals,
        "rates": rates,
        "limitations": [
            "Synthetic pilot only; not a held-out evaluation.",
            "Reference projections are minimal and require independent review.",
            "No novelty, production reliability or general-intelligence claim is supported."
        ],
    }
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(payload, indent=2, sort_keys=True) + "\n")
    print(json.dumps(payload, indent=2, sort_keys=True))

if __name__ == "__main__":
    main()
