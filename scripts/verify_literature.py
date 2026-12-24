#!/usr/bin/env python3
"""Verify literature/records.json and literature/literature.sqlite.

Offline verification of structure, counts and JSON<->SQLite consistency. Live
Crossref verification is performed by scripts/build_literature.py when network
is available and the environment variable LITERATURE_LIVE_CHECK=1 is set.
"""
import json
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LIT = ROOT / "literature"


def main() -> int:
    data = json.loads((LIT / "records.json").read_text(encoding="utf-8"))
    records = data["records"]
    assert len(records) == data["verified_count"] >= 30, f"Expected >=30 verified records, got {len(records)}"
    dois = [r["doi"] for r in records]
    keys = [r["key"] for r in records]
    assert len(dois) == len(set(dois)), "Duplicate DOIs found"
    assert len(keys) == len(set(keys)), "Duplicate keys found"
    for r in records:
        for field in ("doi", "title", "authors", "year", "topic", "relevance_to_vishn", "verification"):
            assert r.get(field) not in (None, "", []), f"Missing {field} on {r['key']}"
        assert r["verification"]["http_status"] == 200 and r["verification"]["doi_matched_exactly"]
        assert r["verification"]["source"].startswith("Crossref REST API")
    unresolved = json.loads((LIT / "unresolved-queries.json").read_text(encoding="utf-8"))

    # Auto-build sqlite deterministically from JSON if not present (fresh clone)
    if not (LIT / "literature.sqlite").exists():
        import subprocess, sys
        subprocess.run([sys.executable, str(ROOT / "scripts" / "build_sqlite.py")], check=True)

    conn = sqlite3.connect(LIT / "literature.sqlite")
    cur = conn.cursor()
    assert cur.execute("PRAGMA integrity_check").fetchone()[0] == "ok"
    db_count = cur.execute("SELECT COUNT(*) FROM papers").fetchone()[0]
    db_unres = cur.execute("SELECT COUNT(*) FROM unresolved").fetchone()[0]
    db_dois = {row[0] for row in cur.execute("SELECT doi FROM papers").fetchall()}
    conn.close()
    assert db_count == len(records), f"SQLite count {db_count} != JSON {len(records)}"
    assert db_unres == len(unresolved)
    assert db_dois == set(dois)
    print(f"Literature verification OK: {len(records)} Crossref-verified records, {len(unresolved)} unresolved, JSON == SQLite.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
