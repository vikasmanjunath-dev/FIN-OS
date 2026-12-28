#!/usr/bin/env python3
"""Anonymous read probe: exit 0 only if no table shows a row to the public anon key.

Sends HEAD with count=exact, so no row data is downloaded. An empty table with RLS off
also reports 0, so pair this with tests/test_rls_static.py.
"""
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def tables():
    sql = "\n".join(p.read_text() for p in sorted((ROOT / "supabase").glob("*.sql")))
    return sorted(set(re.findall(r"(?im)^\s*create table (?:if not exists )?(?:public\.)?(\w+)", sql)))


def elsewhere():
    """Tables the live project may hold that supabase/*.sql does not create: other schema files, and names only the apps use."""
    others = [ROOT / "services" / "alerts" / "schema.sql", ROOT / "voiceagent" / "schema.sql"]
    sql = "\n".join(p.read_text() for p in others if p.exists())
    found = re.findall(r"(?im)^\s*create table (?:if not exists )?(?:public\.)?(\w+)", sql)
    return sorted((set(found) | {"user_context", "financial_profiles"}) - set(tables()))


def config():
    js = (ROOT / "js" / "supabase-config.js").read_text()
    return (re.search(r"SUPABASE_URL\s*=\s*'([^']+)'", js)[1],
            re.search(r"SUPABASE_ANON_KEY\s*=\s*'([^']+)'", js)[1])


def fetch(url, key, table):
    """Return (status, visible row count or None)."""
    req = urllib.request.Request(
        f"{url}/rest/v1/{table}?select=*", method="HEAD",
        headers={"apikey": key, "Authorization": f"Bearer {key}", "Prefer": "count=exact"})
    try:
        with urllib.request.urlopen(req, timeout=20) as res:
            total = res.headers.get("content-range", "").rpartition("/")[2]
            return res.status, int(total) if total.isdigit() else None
    except urllib.error.HTTPError as e:
        return e.code, None


def verdict(status, count):
    if status in (401, 403):
        return "PASS"
    if status in (200, 206) and count == 0:
        return "PASS"
    if status in (200, 206) and count:
        return "LEAK"
    return "UNKNOWN"  # missing table, outage: never counted as safe


def main(get=fetch):
    url, key = config()
    bad = 0
    extra = elsewhere()
    for t in tables() + extra:
        status, count = get(url, key, t)
        v = verdict(status, count)
        if status == 404 and t in extra:
            v = "ABSENT"  # not in this project, so nothing to leak
        bad += v not in ("PASS", "ABSENT")
        print(f"{v:7} {t} (http {status}, visible rows {count})")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
