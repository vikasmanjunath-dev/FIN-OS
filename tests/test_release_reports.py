"""scripts/funnel.sql on a throwaway PostgreSQL, and scripts/wama_report.py on a small export."""
import os
import sys

from tests.test_usage_sql import ROOT, sql, uid, upsert, week  # noqa: F401  (sql is a fixture)
import pytest

sys.path.insert(0, os.path.join(ROOT, "scripts"))
from wama_report import report  # noqa: E402


def test_funnel_for_a_seeded_cohort(sql):  # noqa: F811
    from tests.test_usage_sql import find
    if not find("psql"):
        pytest.skip("PostgreSQL binaries not installed")
    start, later = week(6), week(2)
    sql(upsert(uid(1), start, 3, True) + upsert(uid(1), later, 1, False) + upsert(uid(2), start, 1, False)
        + upsert(uid(3), start, 0, False))
    rows = [r.split("|") for r in sql(open(os.path.join(ROOT, "scripts", "funnel.sql")).read())]
    assert [(s, int(n), float(p)) for s, n, p in rows] == [
        ("signed_up", 4, 100.0), ("counting_on", 3, 75.0), ("acted", 2, 50.0),
        ("acted_first_session", 1, 25.0), ("active_in_week_4", 1, 25.0)]
    sql("DELETE FROM usage_weekly")


def test_report_shows_change_and_retention():
    text = report([
        {"metric": "wama", "period": "2027-W08", "value": "5"},
        {"metric": "wama", "period": "2027-W07", "value": "3"},
        {"metric": "activation_pct", "period": "all", "value": "66.7"},
        {"metric": "w4_retention_pct", "period": "2027-W03", "value": "33.3"},
    ])
    assert text.index("| 2027-W07 | 3 | - |") < text.index("| 2027-W08 | 5 | +2 |")
    assert "66.7% acted" in text and "| 2027-W03 | 33.3% |" in text


def test_report_with_no_rows():
    text = report([])
    assert "No actions recorded yet." in text and "Not available yet." in text
