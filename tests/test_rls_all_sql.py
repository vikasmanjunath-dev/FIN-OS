"""Every table any SQL file creates, not only supabase/: row level security on, and at least one policy."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FILES = sorted((ROOT / "supabase").glob("*.sql")) + [ROOT / "services" / "alerts" / "schema.sql", ROOT / "voiceagent" / "schema.sql"]
SQL = re.sub(r"--[^\n]*", "", "\n".join(p.read_text() for p in FILES))
TABLES = sorted(set(re.findall(r"(?i)create table\s+(?:if not exists\s+)?(?:public\.)?(\w+)", SQL)))


def test_every_table_has_row_security_and_a_policy():
    assert {"agent_memories", "alerts", "profiles", "usage_weekly"} <= set(TABLES)
    missing = [t for t in TABLES
               if not re.search(rf"(?i)alter table\s+(?:if exists\s+)?(?:public\.)?{t}\s+enable row level security", SQL)
               or not re.search(rf"(?is)create policy[^;]*?\bon\s+(?:public\.)?{t}\b", SQL)]
    assert missing == []
