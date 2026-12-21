#!/usr/bin/env python3
"""EXP-003: executable counterexamples for bitemporal evidence projection."""
from __future__ import annotations
import json
from dataclasses import dataclass
from typing import Optional

@dataclass(frozen=True)
class Fact:
    fact_id: str
    value: bool
    authority: int
    valid_from: int
    valid_to: Optional[int]
    tx_from: int
    tx_to: Optional[int]

    def transaction_visible(self, knowledge_time: int) -> bool:
        return self.tx_from <= knowledge_time and (
            self.tx_to is None or knowledge_time < self.tx_to
        )

    def valid_at(self, business_time: int) -> bool:
        return self.valid_from <= business_time and (
            self.valid_to is None or business_time < self.valid_to
        )

@dataclass(frozen=True)
class Case:
    name: str
    business_time: int
    knowledge_time: int
    facts: tuple[Fact, ...]
    expected: bool


def latest_arrival(case: Case) -> Optional[Fact]:
    rows = [f for f in case.facts if f.transaction_visible(case.knowledge_time)]
    return max(rows, key=lambda f: (f.tx_from, f.fact_id), default=None)


def authority_only(case: Case) -> Optional[Fact]:
    rows = [f for f in case.facts if f.transaction_visible(case.knowledge_time)]
    return max(rows, key=lambda f: (f.authority, f.tx_from, f.fact_id), default=None)


def bitemporal_authority(case: Case) -> Optional[Fact]:
    rows = [
        f for f in case.facts
        if f.transaction_visible(case.knowledge_time)
        and f.valid_at(case.business_time)
    ]
    return max(rows, key=lambda f: (f.authority, f.tx_from, f.fact_id), default=None)


def cases() -> tuple[Case, ...]:
    return (
        Case(
            "expired_high_authority_assertion", 7, 10,
            (
                Fact("register-old", True, 3, 0, 5, 1, None),
                Fact("operator-current", False, 1, 5, None, 6, None),
            ), False,
        ),
        Case(
            "retroactive_correction_before_arrival", 6, 8,
            (
                Fact("register-original", True, 3, 0, None, 1, 9),
            ), True,
        ),
        Case(
            "retroactive_correction_after_arrival", 6, 10,
            (
                Fact("register-original", True, 3, 0, None, 1, 9),
                Fact("register-correction", False, 3, 0, None, 9, None),
            ), False,
        ),
        Case(
            "future_effective_change", 10, 10,
            (
                Fact("register-before", False, 3, 0, 12, 1, None),
                Fact("register-future", True, 3, 12, None, 8, None),
            ), False,
        ),
        Case(
            "transaction_time_retraction", 6, 8,
            (
                Fact("register-grant", True, 3, 0, None, 1, 9),
            ), True,
        ),
        Case(
            "transaction_time_retraction_after", 6, 10,
            (
                Fact("register-grant", True, 3, 0, None, 1, 9),
                Fact("register-revocation", False, 3, 0, None, 9, None),
            ), False,
        ),
    )


def evaluate() -> dict:
    output = []
    for case in cases():
        selected = {
            "latest_arrival": latest_arrival(case),
            "authority_only": authority_only(case),
            "bitemporal_authority": bitemporal_authority(case),
        }
        row = {
            "case": case.name,
            "business_time": case.business_time,
            "knowledge_time": case.knowledge_time,
            "expected": case.expected,
            "policies": {},
        }
        for name, fact in selected.items():
            value = None if fact is None else fact.value
            row["policies"][name] = {
                "selected_fact": None if fact is None else fact.fact_id,
                "value": value,
                "correct": value is case.expected,
            }
        output.append(row)
    summary = {}
    for policy in ("latest_arrival", "authority_only", "bitemporal_authority"):
        summary[policy] = {
            "correct": sum(r["policies"][policy]["correct"] for r in output),
            "cases": len(output),
        }
    return {"experiment": "EXP-003", "status": "finite_semantic_counterexample_suite",
            "cases": output, "summary": summary}


if __name__ == "__main__":
    print(json.dumps(evaluate(), indent=2))
