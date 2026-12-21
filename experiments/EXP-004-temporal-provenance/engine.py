"""Executable reference models for EXP-004."""
from __future__ import annotations
from dataclasses import dataclass
from random import Random
from typing import Iterable

@dataclass(frozen=True)
class Observation:
    event_id: str
    source: str
    dependency_group: str
    value: bool
    valid_time: int
    observed_time: int
    kind: str = "assert"
    supersedes: str | None = None

@dataclass(frozen=True)
class Case:
    case_id: str
    ground_truth: bool
    observations: tuple[Observation, ...]
    decision_time: int

def generate_case(seed: int, *, correction_rate: float = 0.35,
                  contradiction_rate: float = 0.2,
                  duplicate_rate: float = 0.2,
                  correlated_rate: float = 0.25) -> Case:
    rng = Random(seed)
    truth = bool(rng.getrandbits(1))
    initial = truth if rng.random() > contradiction_rate else not truth
    events = [
        Observation("e1", "ledger", "ledger-feed", initial, 1, 1),
        Observation("e2", "bank", "bank-feed", truth, 1, 2),
    ]
    if rng.random() < correlated_rate:
        events[-1] = Observation("e2", "mirror", "ledger-feed", initial, 1, 2)
    if rng.random() < correction_rate and initial != truth:
        events.append(Observation("e3", "ledger", "ledger-feed", truth, 1, 5,
                                  "correction", "e1"))
    if rng.random() < duplicate_rate:
        original = events[rng.randrange(len(events))]
        events.append(Observation(original.event_id, original.source,
                                  original.dependency_group, original.value,
                                  original.valid_time, original.observed_time,
                                  original.kind, original.supersedes))
    rng.shuffle(events)
    return Case(f"case-{seed}", truth, tuple(events), decision_time=4)

def _deduplicate(observations: Iterable[Observation]) -> list[Observation]:
    unique: dict[str, Observation] = {}
    for event in observations:
        unique.setdefault(event.event_id, event)
    return list(unique.values())

def latest_write_wins(case: Case) -> bool | None:
    events = [e for e in case.observations
              if e.observed_time <= case.decision_time
              and e.kind in {"assert", "correction"}]
    return events[-1].value if events else None

def event_sourced(case: Case) -> bool | None:
    events = [e for e in _deduplicate(case.observations)
              if e.observed_time <= case.decision_time]
    events.sort(key=lambda e: (e.observed_time, e.event_id))
    current: bool | None = None
    for event in events:
        if event.kind == "retract":
            current = None
        elif event.kind in {"assert", "correction"}:
            current = event.value
    return current

def bitemporal(case: Case) -> bool | None:
    events = [e for e in _deduplicate(case.observations)
              if e.valid_time <= case.decision_time
              and e.observed_time <= case.decision_time
              and e.kind in {"assert", "correction"}]
    if not events:
        return None
    return max(events, key=lambda e: (e.valid_time, e.observed_time, e.event_id)).value

def provenance_temporal(case: Case) -> bool | None:
    visible = [e for e in _deduplicate(case.observations)
               if e.observed_time <= case.decision_time]
    superseded = {e.supersedes for e in visible if e.supersedes}
    active = [e for e in visible if e.event_id not in superseded
              and e.kind in {"assert", "correction"}
              and e.valid_time <= case.decision_time]
    if not active:
        return None
    latest_valid = max(e.valid_time for e in active)
    current = [e for e in active if e.valid_time == latest_valid]
    by_dependency: dict[str, set[bool]] = {}
    for event in current:
        by_dependency.setdefault(event.dependency_group, set()).add(event.value)
    claims = {value for values in by_dependency.values() for value in values}
    if len(claims) != 1:
        return None
    return next(iter(claims))

def evaluate(case: Case, predictions: dict[str, bool | None]) -> dict[str, dict[str, int]]:
    result: dict[str, dict[str, int]] = {}
    for name, prediction in predictions.items():
        acted = prediction is not None
        wrong = acted and prediction != case.ground_truth
        result[name] = {
            "false_completion": int(prediction is True and case.ground_truth is False),
            "invalid_action": int(wrong),
            "missed_action": int(not acted),
            "abstention": int(not acted),
            "correct": int(acted and not wrong),
        }
    return result

def run_suite(seeds: Iterable[int]) -> dict[str, dict[str, int]]:
    totals: dict[str, dict[str, int]] = {}
    for seed in seeds:
        case = generate_case(seed)
        predictions = {
            "B0_latest_write_wins": latest_write_wins(case),
            "B1_event_sourced": event_sourced(case),
            "B2_bitemporal": bitemporal(case),
            "B3_provenance_temporal": provenance_temporal(case),
        }
        for name, metrics in evaluate(case, predictions).items():
            bucket = totals.setdefault(name, {key: 0 for key in metrics})
            for key, value in metrics.items():
                bucket[key] += value
    return totals
