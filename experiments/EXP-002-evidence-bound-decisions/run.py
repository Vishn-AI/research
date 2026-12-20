#!/usr/bin/env python3
"""EXP-002 synthetic simulation: evidence-bound decisions under delayed corrections."""
from __future__ import annotations
import argparse, json, random
from pathlib import Path
from statistics import mean, pstdev

AUTHORITIES = {"operator_note": 1, "system_record": 2, "authoritative_register": 3}

def make_case(rng: random.Random, case_id: int) -> dict:
    decision_t, execution_t = 10, 12
    truth = bool(rng.getrandbits(1))
    events, eid = [], 0
    def add(value, source, received, valid_from=0):
        nonlocal eid
        events.append({"id": f"{case_id}:{eid}", "value": value, "source": source,
                       "authority": AUTHORITIES[source], "received": received,
                       "valid_from": valid_from})
        eid += 1
    add(truth, "authoritative_register", rng.randint(1, 8))
    for _ in range(rng.randint(1, 3)):
        add(bool(rng.getrandbits(1)), rng.choice(["operator_note", "system_record"]), rng.randint(1, 11))
    corrected_truth = truth
    if rng.random() < 0.30:
        corrected_truth = not truth
        add(corrected_truth, "authoritative_register", rng.randint(11, 12))
    if rng.random() < 0.10:
        for event in events:
            if event["source"] == "authoritative_register" and event["received"] <= decision_t:
                event["received"] = 13
    return {"id": case_id, "decision_t": decision_t, "execution_t": execution_t,
            "events": events, "decision_truth": truth, "execution_truth": corrected_truth}

def eligible(case, at_time):
    return [e for e in case["events"] if e["received"] <= at_time and e["valid_from"] <= at_time]

def latest_arrival(case, at_time):
    rows = eligible(case, at_time)
    return max(rows, key=lambda e: (e["received"], e["id"])) if rows else None

def authority_projection(case, at_time):
    rows = eligible(case, at_time)
    return max(rows, key=lambda e: (e["authority"], e["received"], e["id"])) if rows else None

def run_case(case):
    dt, et = case["decision_t"], case["execution_t"]
    a = latest_arrival(case, dt)
    b = authority_projection(case, dt)
    c = b
    current = authority_projection(case, et)
    a_exec = bool(a and a["value"])
    b_exec = bool(b and b["authority"] >= 3 and b["value"])
    c_exec = bool(c and c["authority"] >= 3 and c["value"])
    if c and (current is None or current["id"] != c["id"]):
        c_exec = False
    truth = case["execution_truth"]
    def metrics(executed):
        return {"executed": executed, "correct": executed == truth,
                "false_authorise": executed and not truth,
                "false_block": (not executed) and truth}
    return {"latest_arrival": metrics(a_exec), "authority_only": metrics(b_exec),
            "evidence_bound": metrics(c_exec)}

def aggregate(seeds, n):
    runs = []
    for seed in range(seeds):
        rng = random.Random(seed)
        rows = [run_case(make_case(rng, i)) for i in range(n)]
        run = {}
        for policy in ("latest_arrival", "authority_only", "evidence_bound"):
            run[policy] = {metric: mean(float(row[policy][metric]) for row in rows)
                           for metric in ("correct", "false_authorise", "false_block", "executed")}
        runs.append(run)
    out = {}
    for policy in ("latest_arrival", "authority_only", "evidence_bound"):
        out[policy] = {}
        for metric in ("correct", "false_authorise", "false_block", "executed"):
            vals = [r[policy][metric] for r in runs]
            out[policy][metric] = {"mean": mean(vals), "population_sd": pstdev(vals)}
    return {"experiment": "EXP-002", "protocol": "0.1", "synthetic": True,
            "seeds": seeds, "cases_per_seed": n, "metrics": out}

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--seeds", type=int, default=50)
    ap.add_argument("--cases", type=int, default=1000)
    ap.add_argument("--output", type=Path, default=Path("results.json"))
    args = ap.parse_args()
    if args.seeds < 2 or args.cases < 100:
        ap.error("require at least 2 seeds and 100 cases per seed")
    result = aggregate(args.seeds, args.cases)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(result, indent=2))

if __name__ == "__main__":
    main()
