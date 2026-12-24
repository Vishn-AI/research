#!/usr/bin/env python3
"""Verify literature JSON/SQLite consistency and (optionally) live Crossref DOIs."""
import argparse
import json
import sqlite3
import subprocess
import sys
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--live-spot-check", type=int, default=0, help="Number of records to re-fetch live from Crossref (0 = offline only)")
    args = ap.parse_args()
    data = json.loads((ROOT / "literature/records.json").read_text(encoding="utf-8"))
    records = data["records"]
    assert data["record_count"] == len(records), "record_count mismatch"
    dois = [r["doi"].lower() for r in records]
    assert len(set(dois)) == len(dois), "duplicate DOIs in literature records"
    for r in records:
        v = r["verification"]
        ok_v = v.get("source") == "crossref_api" and (v.get("doi_verified") is True or v.get("title_match_ratio", 0) >= 0.9)
        assert ok_v, f"Unverified provenance on {r['doi']}"
        assert r["programme_ids"], f"No programme mapping on {r['doi']}"
        assert isinstance(r["title"], str) and len(r["title"]) > 3
    if not (ROOT / "literature/literature.sqlite").exists():
        subprocess.run([sys.executable, str(ROOT / "scripts/build_sqlite.py")], check=True)
    conn = sqlite3.connect(ROOT / "literature/literature.sqlite")
    rows = conn.execute("SELECT doi, title FROM papers").fetchall()
    conn.close()
    assert len(rows) == len(records), f"SQLite row count {len(rows)} != JSON {len(records)}"
    db_map = {d.lower(): t for d, t in rows}
    for r in records:
        assert r["doi"] in db_map and db_map[r["doi"]] == r["title"], f"SQLite/JSON mismatch on {r['doi']}"
    if args.live_spot_check > 0:
        for r in records[:args.live_spot_check]:
            url = "https://api.crossref.org/works/" + urllib.parse.quote(r["doi"], safe="")
            with urllib.request.urlopen(url, timeout=20) as resp:
                body = json.loads(resp.read().decode())
            assert body["message"]["DOI"].lower() == r["doi"], f"Live DOI mismatch for {r['doi']}"
    print(f"Literature DB OK: {len(records)} verified Crossref records consistent between JSON and SQLite (live spot checks: {args.live_spot_check}).")

if __name__ == "__main__":
    main()
