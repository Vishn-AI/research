#!/usr/bin/env python3
"""Deterministically build literature/literature.sqlite from verified records.json (offline)."""
import json
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

def build() -> int:
    data = json.loads((ROOT / "literature/records.json").read_text(encoding="utf-8"))
    records = data["records"]
    db = ROOT / "literature/literature.sqlite"
    if db.exists():
        db.unlink()
    conn = sqlite3.connect(db)
    conn.executescript("""
        CREATE TABLE metadata (key TEXT PRIMARY KEY, value TEXT NOT NULL);
        CREATE TABLE papers (
            key TEXT PRIMARY KEY, doi TEXT NOT NULL UNIQUE, title TEXT NOT NULL,
            year INTEGER, container_title TEXT, publisher TEXT, type TEXT,
            url TEXT NOT NULL, doi_url TEXT NOT NULL, authors_json TEXT NOT NULL,
            verification_json TEXT NOT NULL, verified_at TEXT NOT NULL
        );
        CREATE TABLE programme_literature (
            programme_id TEXT NOT NULL, paper_key TEXT NOT NULL, topic TEXT NOT NULL,
            PRIMARY KEY (programme_id, paper_key), FOREIGN KEY (paper_key) REFERENCES papers(key)
        );
    """)
    conn.execute("INSERT INTO metadata VALUES (?, ?)", ("schema_version", data["schema_version"]))
    conn.execute("INSERT INTO metadata VALUES (?, ?)", ("generated_at", data["generated_at"]))
    for r in records:
        conn.execute("INSERT INTO papers VALUES (?,?,?,?,?,?,?,?,?,?,?,?)", (
            r["key"], r["doi"], r["title"], r["year"], r["container_title"], r["publisher"], r["type"],
            r["url"], r["doi_url"], json.dumps(r["authors"], ensure_ascii=False),
            json.dumps(r["verification"], sort_keys=True), data["generated_at"]))
        for pid in r["programme_ids"]:
            conn.execute("INSERT INTO programme_literature VALUES (?,?,?)", (pid, r["key"], r["topic"]))
    conn.commit()
    count = conn.execute("SELECT COUNT(*) FROM papers").fetchone()[0]
    conn.close()
    return count

if __name__ == "__main__":
    print(f"Built literature/literature.sqlite with {build()} rows from records.json.")
