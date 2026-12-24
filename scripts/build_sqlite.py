#!/usr/bin/env python3
"""Deterministically rebuild literature/literature.sqlite from versioned records.json.

The SQLite binary is gitignored because MCP text pushes cannot transport binary
files cleanly; this builder reconstructs an identical-content SQLite database
offline (no network access required) from the Crossref-verified JSON export.
"""
import json
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB = ROOT / "literature" / "literature.sqlite"
JSON_PATH = ROOT / "literature" / "records.json"
UNRESOLVED_PATH = ROOT / "literature" / "unresolved-queries.json"


def main() -> int:
    data = json.loads(JSON_PATH.read_text(encoding="utf-8"))
    records = data["records"]
    unresolved = json.loads(UNRESOLVED_PATH.read_text(encoding="utf-8")) if UNRESOLVED_PATH.exists() else []
    if DB.exists():
        DB.unlink()
    conn = sqlite3.connect(DB)
    cur = conn.cursor()
    cur.executescript(
        """
        CREATE TABLE metadata (key TEXT PRIMARY KEY, value TEXT NOT NULL);
        CREATE TABLE papers (
            key TEXT PRIMARY KEY,
            doi TEXT NOT NULL UNIQUE,
            doi_url TEXT NOT NULL,
            title TEXT NOT NULL,
            container_title TEXT,
            type TEXT,
            publisher TEXT,
            year INTEGER,
            authors_json TEXT NOT NULL,
            cited_by_count INTEGER,
            issn_json TEXT NOT NULL,
            topic TEXT NOT NULL,
            relevance_to_vishn TEXT NOT NULL,
            verified_at TEXT NOT NULL,
            verification_source TEXT NOT NULL
        );
        CREATE TABLE unresolved (
            key TEXT PRIMARY KEY,
            doi TEXT NOT NULL,
            topic TEXT,
            reason TEXT NOT NULL
        );
        CREATE INDEX idx_papers_topic ON papers(topic);
        CREATE INDEX idx_papers_year ON papers(year);
        """
    )
    cur.executemany("INSERT INTO metadata (key, value) VALUES (?, ?)", [
        ("schema_version", data.get("schema_version", "1.0.0")),
        ("generated_at", data.get("generated_at", "")),
        ("verification_method", data.get("verification_method", "")),
        ("verified_count", str(len(records))),
        ("unresolved_count", str(len(unresolved))),
        ("source_json", "literature/records.json"),
        ("ai_generated_summaries", "false"),
    ])
    for r in records:
        cur.execute(
            "INSERT INTO papers VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
            (
                r["key"], r["doi"], r["doi_url"], r["title"], r["container_title"], r["type"],
                r.get("publisher"), r["year"], json.dumps(r["authors"], ensure_ascii=False),
                r.get("is_referenced_by_count"), json.dumps(r.get("issn") or []), r["topic"],
                r["relevance_to_vishn"], r["verification"]["verified_at"], r["verification"]["source"],
            ),
        )
    for u in unresolved:
        cur.execute("INSERT INTO unresolved VALUES (?,?,?,?)", (u["key"], u["doi"], u.get("topic"), u["reason"]))
    conn.commit()
    integrity = cur.execute("PRAGMA integrity_check").fetchone()[0]
    count = cur.execute("SELECT COUNT(*) FROM papers").fetchone()[0]
    conn.close()
    if integrity != "ok" or count != len(records):
        raise SystemExit(f"Integrity check failed: {integrity}, count={count}")
    print(f"Built {DB} with {count} verified papers ({len(unresolved)} unresolved).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
