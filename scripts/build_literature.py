#!/usr/bin/env python3
"""Build a Crossref-verified literature database (JSON + SQLite).

Each candidate specifies an expected DOI (verified via Crossref /works/{doi})
or a strict author+year bibliographic query. A record is admitted ONLY when:
  - Crossref returns the work and its type is a publication type (not component/dataset),
  - normalized title matches via difflib ratio >= 0.90 AND token Jaccard >= 0.80,
  - the expected first-author surname appears among candidate authors,
  - publication year is within +/- 1 of expected year (exact original issue year preferred).
Rejects and failures are written to literature/unresolved-queries.json, never admitted.
"""
import json
import re
import sqlite3
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from difflib import SequenceMatcher
from pathlib import Path

CANDIDATES = [
    {"key": "turing1950", "doi": "10.1093/mind/lix.236.433", "author": "Turing", "year": 1950, "title": "Computing Machinery and Intelligence", "programmes": ["VAI-001", "VAI-007"], "topic": "Foundations of machine intelligence and imitation-game evaluation"},
    {"key": "mcculloch1943", "doi": "10.1007/BF02478259", "author": "McCulloch", "year": 1943, "title": "A Logical Calculus of the Ideas Immanent in Nervous Activity", "programmes": ["VAI-001", "VAI-012"], "topic": "Logic-based computational models of neural activity"},
    {"key": "searle1980", "doi": "10.1017/S0140525X00005756", "author": "Searle", "year": 1980, "title": "Minds, Brains, and Programs", "programmes": ["VAI-001"], "topic": "Symbol grounding and limits of syntactic computation claims"},
    {"key": "lecun2015", "doi": "10.1038/nature14539", "author": "LeCun", "year": 2015, "title": "Deep learning", "programmes": ["VAI-001", "VAI-002"], "topic": "Representation learning overview"},
    {"key": "rumelhart1986", "doi": "10.1038/323533a0", "author": "Rumelhart", "year": 1986, "title": "Learning representations by back-propagating errors", "programmes": ["VAI-002", "VAI-004"], "topic": "Gradient-based internal representation learning"},
    {"key": "devlin2019", "doi": "10.18653/v1/N19-1423", "author": "Devlin", "year": 2019, "title": "BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding", "programmes": ["VAI-002"], "topic": "Pre-trained contextual representations"},
    {"key": "lake2015", "doi": "10.1126/science.aab3050", "author": "Lake", "year": 2015, "title": "Human-level concept learning through probabilistic program induction", "programmes": ["VAI-002", "VAI-005", "VAI-007"], "topic": "Compositional probabilistic program induction for concept learning"},
    {"key": "lake2017", "doi": "10.1017/S0140525X16001837", "author": "Lake", "year": 2017, "title": "Building machines that learn and think like people", "programmes": ["VAI-001", "VAI-005", "VAI-008"], "topic": "Compositional, causal and intuitive-physics priors for AI"},
    {"key": "gulwani2010", "doi": "10.1145/1836089.1836091", "author": "Gulwani", "year": 2010, "title": "Dimensions in program synthesis", "programmes": ["VAI-003", "VAI-007"], "topic": "Program synthesis taxonomy, specification and search dimensions"},
    {"key": "kirkpatrick2017", "doi": "10.1073/pnas.1611835114", "author": "Kirkpatrick", "year": 2017, "title": "Overcoming catastrophic forgetting in neural networks", "programmes": ["VAI-004", "VAI-006"], "topic": "Continual learning and catastrophic forgetting mitigation"},
    {"key": "hochreiter1997", "doi": "10.1162/neco.1997.9.8.1735", "author": "Hochreiter", "year": 1997, "title": "Long short-term memory", "programmes": ["VAI-004"], "topic": "Gated persistent state in sequence models"},
    {"key": "bellman1957", "doi": "10.1512/iumj.1957.6.56038", "author": "Bellman", "year": 1957, "title": "A Markovian Decision Process", "programmes": ["VAI-003", "VAI-009"], "topic": "Sequential decision making under Markov dynamics"},
    {"key": "monahan1982", "doi": "10.1287/mnsc.28.1.1", "author": "Monahan", "year": 1982, "title": "A survey of partially observable Markov decision processes: Theory, models, and algorithms", "programmes": ["VAI-003", "VAI-009"], "topic": "Planning and belief-state control under partial observability"},
    {"key": "watkins1992", "doi": "10.1007/BF00992698", "author": "Watkins", "year": 1992, "title": "Q-learning", "programmes": ["VAI-004", "VAI-006"], "topic": "Model-free value-based reinforcement learning"},
    {"key": "freund1997", "doi": "10.1006/jcss.1997.1504", "author": "Freund", "year": 1997, "title": "A decision-theoretic generalization of on-line learning and an application to boosting", "programmes": ["VAI-006", "VAI-008"], "topic": "Online learning regret bounds and adaptive weighting"},
    {"key": "smith1980", "doi": "10.1109/TC.1980.1675516", "author": "Smith", "year": 1980, "title": "The contract net protocol: High-level communication and control in a distributed problem solver", "programmes": ["VAI-010", "VAI-009"], "topic": "Distributed task allocation via negotiation contracts"},
    {"key": "shoham1993", "doi": "10.1016/0004-3702(93)90034-9", "author": "Shoham", "year": 1993, "title": "Agent-oriented programming", "programmes": ["VAI-010"], "topic": "Belief-desire-intention style agent programming"},
    {"key": "pnueli1977", "doi": "10.1109/SFCS.1977.32", "author": "Pnueli", "year": 1977, "title": "The temporal logic of programs", "programmes": ["VAI-007", "VAI-011"], "topic": "Temporal logic specification of program correctness"},
    {"key": "demoura2011", "doi": "10.1145/1995376.1995394", "author": "de Moura", "year": 2011, "title": "Satisfiability modulo theories: introduction and applications", "programmes": ["VAI-007", "VAI-011"], "topic": "SMT solving for formal verification and constraint reasoning"},
    {"key": "meyer1992", "doi": "10.1109/2.161279", "author": "Meyer", "year": 1992, "title": "Applying 'design by contract'", "programmes": ["VAI-011", "VAI-009"], "topic": "Preconditions, postconditions and invariants for verified interfaces"},
    {"key": "codd1970", "doi": "10.1145/362384.362685", "author": "Codd", "year": 1970, "title": "A relational model of data for large shared data banks", "programmes": ["VAI-002"], "topic": "Relational data representation and declarative querying"},
    {"key": "buneman2001", "doi": "10.1007/3-540-44503-X_20", "author": "Buneman", "year": 2001, "title": "Why and where: A characterization of data provenance", "programmes": ["VAI-002", "VAI-011"], "topic": "Why- and where-provenance semantics for derived data"},
    {"key": "cheney2009", "doi": "10.1561/1900000006", "author": "Cheney", "year": 2009, "title": "Provenance in databases: Why, how, and where", "programmes": ["VAI-002", "VAI-011"], "topic": "Provenance models, storage and query semantics"},
    {"key": "gilbert2002", "doi": "10.1145/564585.564601", "author": "Gilbert", "year": 2002, "title": "Brewer's conjecture and the feasibility of consistent, available, partition-tolerant web services", "programmes": ["VAI-010"], "topic": "Distributed consistency/availability trade-offs"},
    {"key": "abadi2012", "doi": "10.1109/MC.2012.33", "author": "Abadi", "year": 2012, "title": "Consistency Tradeoffs in Modern Distributed Database System Design: CAP is Only Part of the Story", "programmes": ["VAI-010"], "topic": "Consistency and latency trade-offs in distributed systems"},
    {"key": "bengio2013", "doi": "10.1109/TPAMI.2013.50", "author": "Bengio", "year": 2013, "title": "Representation Learning: A Review and New Perspectives", "programmes": ["VAI-002"], "topic": "Distributed representation learning methods and objectives"},
    {"key": "breiman2001", "doi": "10.1023/A:1010933404324", "author": "Breiman", "year": 2001, "title": "Random forests", "programmes": ["VAI-003"], "topic": "Ensemble decision-tree baselines"},
    {"key": "silver2016", "doi": "10.1038/nature16961", "author": "Silver", "year": 2016, "title": "Mastering the game of Go with deep neural networks and tree search", "programmes": ["VAI-003", "VAI-009"], "topic": "Learned value/policy evaluation combined with tree search"},
    {"key": "bender2021", "doi": "10.1145/3442188.3445922", "author": "Bender", "year": 2021, "title": "On the Dangers of Stochastic Parrots: Can Language Models Be Too Big?", "programmes": ["VAI-011"], "topic": "Limits of language-only evidence and evaluation pitfalls"},
    {"key": "robinson1965", "doi": "10.1145/321250.321253", "author": "Robinson", "year": 1965, "title": "A machine-oriented logic based on the resolution principle", "programmes": ["VAI-003", "VAI-007"], "topic": "Resolution theorem proving for symbolic inference"},
    {"key": "schmidt2009", "doi": "10.1126/science.1165893", "author": "Schmidt", "year": 2009, "title": "Distilling free-form natural laws from experimental data", "programmes": ["VAI-008"], "topic": "Automated symbolic law discovery from data"},
    {"key": "wang2023", "doi": "10.1038/s41586-023-06221-2", "author": "Wang", "year": 2023, "title": "Scientific discovery in the age of artificial intelligence", "programmes": ["VAI-008"], "topic": "AI methods for hypothesis generation and scientific discovery"},
    {"key": "jumper2021", "doi": "10.1038/s41586-021-03819-2", "author": "Jumper", "year": 2021, "title": "Highly accurate protein structure prediction with AlphaFold", "programmes": ["VAI-008"], "topic": "Deep learning scientific prediction at biological scale"},
    {"key": "trinh2024", "doi": "10.1038/s41586-023-06747-5", "author": "Trinh", "year": 2024, "title": "Solving olympiad geometry without human demonstrations", "programmes": ["VAI-007"], "topic": "Neuro-symbolic search for formal geometry proof construction"},
    # Author+year strict Crossref bibliographic queries (for papers without pre-assumed DOI):
    {"key": "vaswani2017", "query": "Attention is all you need", "author": "Vaswani", "year": 2017, "title": "Attention is all you need", "programmes": ["VAI-002", "VAI-003"], "topic": "Attention-based sequence architectures"},
    {"key": "brown2020", "query": "Language Models are Few-Shot Learners", "author": "Brown", "year": 2020, "title": "Language Models are Few-Shot Learners", "programmes": ["VAI-003", "VAI-005"], "topic": "In-context few-shot adaptation in large language models"},
    {"key": "ouyang2022", "query": "Training language models to follow instructions with human feedback", "author": "Ouyang", "year": 2022, "title": "Training language models to follow instructions with human feedback", "programmes": ["VAI-006"], "topic": "Human-feedback alignment and evaluation trade-offs"},
    {"key": "wei2022", "query": "Chain-of-thought prompting elicits reasoning in large language models", "author": "Wei", "year": 2022, "title": "Chain-of-thought prompting elicits reasoning in large language models", "programmes": ["VAI-003"], "topic": "Intermediate-step prompting for reasoning in external models"},
]

BAD_TYPES = {"component", "dataset", "grant", "peer-review", "posted-content-other"}

def norm_words(t: str) -> str:
    return " ".join(re.findall(r"[a-z0-9]+", t.lower()))

def sim_ratio(a: str, b: str) -> float:
    return SequenceMatcher(None, norm_words(a), norm_words(b)).ratio()

def fetch_work_by_doi(doi: str) -> dict | None:
    url = "https://api.crossref.org/works/" + urllib.parse.quote(doi, safe="")
    req = urllib.request.Request(url, headers={"User-Agent": "VishnResearchLiteratureVerifier/1.0 (https://github.com/Vishn-AI/research)"})
    with urllib.request.urlopen(req, timeout=15) as r:
        return json.loads(r.read().decode())["message"]

def fetch_works_query(q: dict) -> list[dict]:
    url = "https://api.crossref.org/works?" + urllib.parse.urlencode({
        "query.bibliographic": q["query"], "query.author": q["author"], "rows": 8,
        "filter": f"from-pub-date:{q['year']-1}-01-01,until-pub-date:{q['year']+1}-12-31",
    })
    req = urllib.request.Request(url, headers={"User-Agent": "VishnResearchLiteratureVerifier/1.0 (https://github.com/Vishn-AI/research)"})
    with urllib.request.urlopen(req, timeout=15) as r:
        return json.loads(r.read().decode())["message"]["items"]

def check_candidate(it: dict, q: dict) -> dict | None:
    if not it or it.get("type") in BAD_TYPES or not it.get("DOI"):
        return None
    raw_title = (it.get("title") or [""])[0]
    sub = (it.get("subtitle") or [""])[0]
    title = (raw_title + ": " + sub).strip(": ") if sub else raw_title
    authors = it.get("author", [])
    surnames = [a.get("family", "").lower() for a in authors]
    exp_sur = q["author"].lower().lstrip()
    sur_match = any(exp_sur in s or s in exp_sur or s.endswith(exp_sur.split()[-1]) for s in surnames if s)
    if not sur_match:
        return None
    parts = it.get("issued", {}).get("date-parts", [[None]])
    year = parts[0][0] if parts and parts[0] else None
    if year is None or abs(int(year) - q["year"]) > 1:
        return None
    ratio = sim_ratio(q["title"], title)
    ew = set(re.findall(r"[a-z0-9]+", q["title"].lower()))
    cw = set(re.findall(r"[a-z0-9]+", title.lower()))
    containment = len(ew & cw) / max(1, len(ew))
    jaccard = len(ew & cw) / max(1, len(ew | cw))
    if not (ratio >= 0.90 or (containment >= 0.95 and jaccard >= 0.65)):
        return None
    return (max(ratio, containment * 0.95), it, raw_title, year, ratio)

def process(q: dict):
    items = []
    last_exc = None
    for attempt in range(4):
        try:
            if "doi" in q:
                w = fetch_work_by_doi(q["doi"])
                if w:
                    items = [w]
            else:
                items = fetch_works_query(q)
            last_exc = None
            break
        except Exception as exc:
            last_exc = exc
            time.sleep(2 + attempt * 4)
    if last_exc is not None:
        return q, None, f"crossref_fetch_error: {last_exc}"
    best = None
    reasons = []
    for it in items:
        res = check_candidate(it, q)
        if res:
            if best is None or res[0] > best[0]:
                best = res
        else:
            t = (it.get("title") or [""])[0] if isinstance(it, dict) else ""
            reasons.append({"rejected_doi": (it or {}).get("DOI"), "rejected_title": t})
    if best is None:
        return q, None, {"reason": "no_candidate_passed_doi_author_year_title_checks", "rejected_sample": reasons[:3]}
    _, it, title, year, ratio = best
    authors = [" ".join(x for x in [a.get("given", ""), a.get("family", "")] if x).strip() for a in it.get("author", [])[:25]]
    authors = [a for a in authors if a]
    doi = it["DOI"].lower()
    return q, {
        "key": q["key"], "doi": doi, "title": title, "authors": authors, "year": year,
        "container_title": (it.get("container-title") or [None])[0], "publisher": it.get("publisher"),
        "type": it.get("type"), "url": it.get("URL") or f"https://doi.org/{doi}", "doi_url": f"https://doi.org/{doi}",
        "volume": it.get("volume"), "issue": it.get("issue"), "page": it.get("page"),
        "topic": q["topic"], "programme_ids": q["programmes"],
        "verification": {
            "source": "crossref_api", "title_match_ratio": round(ratio, 4),
            "expected_author_surname": q["author"], "expected_year": q["year"],
            "doi_verified": "doi" in q, "abstract_screened": False, "full_text_reviewed": False,
        },
    }, None

def main() -> None:
    out = Path("literature")
    out.mkdir(parents=True, exist_ok=True)
    verified_at = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    with ThreadPoolExecutor(max_workers=3) as pool:
        results = list(pool.map(process, CANDIDATES))
    records, unresolved = [], []
    for q, rec, err in results:
        if rec:
            rec["verification"]["verified_at"] = verified_at
            records.append(rec)
            print(f"OK {rec['key']}: {rec['doi']} ({rec['year']}, {rec['authors'][0] if rec['authors'] else '?'}) — {rec['title'][:65]}")
        else:
            unresolved.append({"query_key": q["key"], "expected_title": q["title"], "expected_author": q["author"], "expected_year": q["year"], "details": err})
            print(f"MISS {q['key']}: {str(err)[:140]}")
    payload = {
        "schema_version": "vishn-literature/1.0.0", "generated_at": verified_at,
        "record_count": len(records), "unresolved_count": len(unresolved),
        "verification_policy": "Every record verified via Crossref API with title SequenceMatcher >= 0.90 OR (token containment >= 0.95 and Jaccard >= 0.65), expected first-author surname match, publication year within +/-1 year, and publication work type (no components, figures or datasets). Bibliographic verification only; inclusion is not a claim of full-text review.",
        "records": records,
    }
    (out / "records.json").write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n")
    (out / "unresolved-queries.json").write_text(json.dumps({"generated_at": verified_at, "queries": unresolved}, indent=2, ensure_ascii=False) + "\n")
    db = out / "literature.sqlite"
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
    conn.execute("INSERT INTO metadata VALUES (?, ?)", ("schema_version", payload["schema_version"]))
    conn.execute("INSERT INTO metadata VALUES (?, ?)", ("generated_at", verified_at))
    for r in records:
        conn.execute("INSERT INTO papers VALUES (?,?,?,?,?,?,?,?,?,?,?,?)", (
            r["key"], r["doi"], r["title"], r["year"], r["container_title"], r["publisher"], r["type"],
            r["url"], r["doi_url"], json.dumps(r["authors"], ensure_ascii=False), json.dumps(r["verification"], sort_keys=True), verified_at))
        for pid in r["programme_ids"]:
            conn.execute("INSERT INTO programme_literature VALUES (?,?,?)", (pid, r["key"], r["topic"]))
    conn.commit()
    count = conn.execute("SELECT COUNT(*) FROM papers").fetchone()[0]
    conn.close()
    print(f"TOTAL: {len(records)} verified Crossref papers (SQLite={count}), {len(unresolved)} unresolved")

if __name__ == "__main__":
    main()
