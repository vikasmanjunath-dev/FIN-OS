"""supabase/other_tables_rls.sql on a real PostgreSQL: skips absent tables, limits each person to their own rows, reruns."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from test_usage_sql import pytestmark, sql, uid  # noqa: F401  (same throwaway database and auth stub)

SCRIPT = (Path(__file__).resolve().parent.parent / "supabase" / "other_tables_rls.sql").read_text()


def test_owner_only_rows_and_rerun(sql):  # noqa: F811
    sql("CREATE TABLE public.user_context (user_id uuid, archetype_profile text);"
        "CREATE TABLE public.user_behavior (id int);"
        f"INSERT INTO public.user_context VALUES ('{uid(1)}','a'), ('{uid(2)}','b');"
        "INSERT INTO public.user_behavior VALUES (1);")
    sql(SCRIPT)
    sql(SCRIPT)
    assert sql("SELECT archetype_profile FROM public.user_context;", as_user=uid(1))[-1:] == ["a"]
    assert sql("SELECT count(*) FROM public.user_behavior;", as_user=uid(1))[-1] == "0"   # no user_id: server only
