#!/usr/bin/env python3
"""Refresh the publications list in assets/js/data.js from the ORCID public API.

Usage:
    python3 scripts/sync_orcid.py                # uses ORCID 0000-0001-8889-4587
    python3 scripts/sync_orcid.py 0000-0002-...  # optional different ORCID iD

Only the block between /* ORCID:START */ and /* ORCID:END */ is rewritten.
Hand-curated `topics` and `featured` flags are preserved by DOI (or title),
and `firstAuthor` is recomputed from the ORCID contributor list.

Requires Python 3.8+ and network access to pub.orcid.org. No dependencies.
"""

import concurrent.futures
import datetime
import html
import json
import re
import sys
import time
import urllib.request
from pathlib import Path

ORCID = sys.argv[1] if len(sys.argv) > 1 else "0000-0001-8889-4587"
ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "assets" / "js" / "data.js"
API = f"https://pub.orcid.org/v3.0/{ORCID}"
HEADERS = {"Accept": "application/json", "User-Agent": "academic-homepage-sync/1.0"}
SELF = {"weitongren"}


def get(url, tries=3):
    for attempt in range(tries):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.load(r)
        except Exception as exc:
            if attempt == tries - 1:
                raise
            print(f"  retry {attempt + 1} for {url}: {exc}", file=sys.stderr)
            time.sleep(1.2 * (attempt + 1))


def clean(text):
    if not text:
        return ""
    text = html.unescape(html.unescape(str(text)))
    text = re.sub(r"<[^>]+>", "", text)
    return re.sub(r"\s+", " ", text).strip()


def value(obj, *keys):
    cur = obj
    for key in keys:
        if not isinstance(cur, dict):
            return None
        cur = cur.get(key)
        if isinstance(cur, dict) and "value" in cur:
            cur = cur["value"]
    return cur


def norm(name):
    return re.sub(r"[^a-z]", "", name.lower())


def fetch_authors(putcode):
    try:
        d = get(f"{API}/work/{putcode}")
        contributors = (d.get("contributors") or {}).get("contributor", [])
        out = []
        for c in contributors:
            n = (c.get("credit-name") or {}).get("value")
            if not n:
                continue
            n = clean(n)
            if len(n) < 80 and "南京大学" not in n and "National Laboratory" not in n:
                out.append(n)
        return putcode, out
    except Exception as exc:
        print(f"  warning: could not fetch authors for {putcode}: {exc}", file=sys.stderr)
        return putcode, []


def main():
    print(f"Fetching ORCID record {ORCID} ...")
    record = get(f"{API}/record")
    groups = record["activities-summary"]["works"]["group"]

    works = []
    for g in groups:
        w = max(g["work-summary"], key=lambda x: len(json.dumps(x)))
        ext = (w.get("external-ids") or {}).get("external-id", [])
        doi = next((e.get("external-id-value") for e in ext if e.get("external-id-type") == "doi"), None)
        year = value(w, "publication-date", "year")
        month = value(w, "publication-date", "month")
        works.append({
            "title": clean(value(w, "title", "title")),
            "journal": clean(value(w, "journal-title")),
            "year": int(year) if year else 0,
            "month": int(month) if month else None,
            "type": "preprint" if w.get("type") == "preprint" else "article",
            "doi": doi,
            "putcode": w.get("put-code"),
        })
    print(f"  {len(works)} works found. Fetching contributor lists ...")

    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        author_map = dict(pool.map(fetch_authors, [w["putcode"] for w in works]))

    source = DATA.read_text(encoding="utf-8")
    m = re.search(r"/\* ORCID:START \*/(.*?)/\* ORCID:END \*/", source, re.S)
    if not m:
        sys.exit("ERROR: ORCID markers not found in assets/js/data.js")
    old = json.loads(m.group(1).strip())
    curated = {(x.get("doi") or x.get("title", "")).lower(): x for x in old}

    fresh = []
    for i, w in enumerate(works, 1):
        authors = author_map.get(w["putcode"], [])
        key = (w["doi"] or w["title"]).lower()
        prev = curated.get(key, {})
        fresh.append({
            "id": i,
            "title": w["title"],
            "authors": authors,
            "journal": w["journal"] or ("Preprint" if w["type"] == "preprint" else ""),
            "year": w["year"],
            "month": w["month"],
            "type": w["type"],
            "doi": w["doi"],
            "topics": prev.get("topics", []),
            "featured": bool(prev.get("featured", False)),
            "firstAuthor": bool(authors) and norm(authors[0]) in SELF,
        })
    fresh.sort(key=lambda x: (-x["year"], -(x["month"] or 0), -x["id"]))

    today = datetime.date.today().isoformat()
    block = "/* ORCID:START */ " + json.dumps(fresh, ensure_ascii=False, indent=2) + " /* ORCID:END */"
    updated = source[:m.start()] + block + source[m.end():]
    updated = re.sub(r'lastSynced: "\d{4}-\d{2}-\d{2}"', f'lastSynced: "{today}"', updated)
    updated = re.sub(r"\|  synced \d{4}-\d{2}-\d{2}", f"|  synced {today}", updated)
    DATA.write_text(updated, encoding="utf-8")

    new_dois = {x["doi"] for x in fresh} - {x.get("doi") for x in old}
    print(f"Done: {len(fresh)} publications written, {len(new_dois)} new DOI(s).")
    print(f"lastSynced -> {today}. Review topics/featured flags for new works, then redeploy.")


if __name__ == "__main__":
    main()
