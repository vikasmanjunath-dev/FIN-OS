"""Every table in supabase/*.sql enables RLS, has a policy and has a delete path; probe logic."""
import importlib.util
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("probe_rls", ROOT / "scripts" / "probe_rls.py")
probe = importlib.util.module_from_spec(spec)
spec.loader.exec_module(probe)
SQL = "\n".join(p.read_text() for p in sorted((ROOT / "supabase").glob("*.sql")))


def test_tables_found():
    assert len(probe.tables()) >= 6


def test_rls_and_policy_on_every_table():
    for t in probe.tables():
        assert re.search(rf"(?i)alter table (?:if exists )?(?:public\.)?{t}\s+enable row level security", SQL), t
        assert re.search(rf"(?is)create policy [^;]*?\bon (?:public\.)?{t}\b", SQL), t


def test_every_table_has_a_delete_path():
    delete = (ROOT / "supabase" / "delete_account.sql").read_text()
    for t in probe.tables():
        cascades = re.search(
            rf"(?is)create table (?:if not exists )?(?:public\.)?{t}\s*\([^;]*?auth\.users\s*\(id\)\s*on delete cascade", SQL)
        assert cascades or re.search(rf"\b{t}\b", delete), t


def test_probe_verdicts():
    assert probe.verdict(401, None) == probe.verdict(200, 0) == "PASS"
    assert probe.verdict(200, 3) == "LEAK"
    assert probe.verdict(404, None) == probe.verdict(500, None) == "UNKNOWN"
    assert probe.main(lambda *a: (200, 1)) == 1
    assert probe.main(lambda *a: (401, None)) == 0


def test_probe_also_covers_tables_defined_elsewhere_and_skips_absent_ones(capsys):
    extra = probe.elsewhere()
    assert {"user_context", "financial_profiles", "agent_memories"} <= set(extra)
    assert probe.main(get=lambda u, k, t: (404, None) if t in extra else (401, None)) == 0
    assert probe.main(get=lambda u, k, t: (200, 2) if t == "user_context" else (401, None)) == 1
    capsys.readouterr()
