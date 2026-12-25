"""supabase/usage_weekly.sql and scripts/wama.sql on a throwaway local PostgreSQL (unix socket only): a row can only grow,
people see only their own rows, and the three release numbers come out right for a seeded cohort."""
import datetime as dt
import glob
import os
import shutil
import subprocess
import tempfile

import pytest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def find(name):
    for d in glob.glob("/opt/homebrew/opt/postgresql@*/bin") + glob.glob("/usr/lib/postgresql/*/bin"):
        if os.path.exists(os.path.join(d, name)):
            return os.path.join(d, name)
    return shutil.which(name)


pytestmark = pytest.mark.skipif(not (find("initdb") and find("pg_ctl") and find("psql")), reason="PostgreSQL binaries not installed")

STUB = """
CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN;
CREATE SCHEMA auth;
CREATE TABLE auth.users (id uuid PRIMARY KEY);
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
GRANT USAGE ON SCHEMA public, auth TO anon, authenticated;
GRANT EXECUTE ON FUNCTION auth.uid() TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated;
"""


def uid(n):
    return f"00000000-0000-0000-0000-{n:012d}"


def week(weeks_ago):
    y, w, _ = (dt.date.today() - dt.timedelta(weeks=weeks_ago)).isocalendar()
    return f"{y}-W{w:02d}"


@pytest.fixture(scope="module")
def sql():
    env = dict(os.environ, LC_ALL="C")
    with tempfile.TemporaryDirectory(dir="/tmp", prefix="pg") as d:          # short path: unix sockets have a length limit
        data = os.path.join(d, "data")
        subprocess.run([find("initdb"), "-D", data, "-U", "postgres", "--auth=trust"], check=True, capture_output=True, env=env, timeout=120)
        subprocess.run([find("pg_ctl"), "-D", data, "-l", os.path.join(d, "log"), "-w", "-o", f"-c listen_addresses='' -k {d}", "start"],
                       check=True, env=env, timeout=60, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        def run(text, as_user=None):
            if as_user:
                text = f"SET ROLE authenticated;\nSELECT set_config('request.jwt.claim.sub','{as_user}',false) \\g /dev/null\n" + text
            r = subprocess.run([find("psql"), "-h", d, "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-XqAt", "-F", "|"],
                               input=text, capture_output=True, text=True, env=env, timeout=60)
            assert r.returncode == 0, r.stderr
            return [line for line in r.stdout.splitlines() if line]

        try:
            run(STUB)
            schema = open(os.path.join(ROOT, "supabase", "usage_weekly.sql")).read()
            run(schema)
            run(schema)                                                      # safe to run twice
            run("INSERT INTO auth.users VALUES " + ",".join(f"('{uid(i)}')" for i in range(1, 5)))
            yield run
        finally:
            subprocess.run([find("pg_ctl"), "-D", data, "-m", "immediate", "stop"], env=env, timeout=60, stdout=subprocess.DEVNULL,
                           stderr=subprocess.DEVNULL)


def upsert(user, wk, actions, first, platform="web"):
    return (f"INSERT INTO usage_weekly (user_id, iso_week, platform, actions, first_session) VALUES ('{user}','{wk}','{platform}',{actions},{str(first).lower()}) "
            "ON CONFLICT (user_id, iso_week, platform) DO UPDATE SET actions = EXCLUDED.actions, first_session = EXCLUDED.first_session;")


def test_a_row_can_grow_but_never_shrink(sql):
    me = uid(4)
    sql(upsert(me, "2020-W01", 5, True), as_user=me)
    sql(upsert(me, "2020-W01", 2, False), as_user=me)                        # a second browser with less history
    assert sql(f"SELECT actions, first_session FROM usage_weekly WHERE user_id='{me}'") == ["5|t"]
    sql(upsert(me, "2020-W01", 7, False), as_user=me)
    assert sql(f"SELECT actions, first_session FROM usage_weekly WHERE user_id='{me}'") == ["7|t"]
    sql(f"DELETE FROM usage_weekly WHERE user_id='{me}'")


def test_people_see_only_their_own_rows(sql):
    sql(upsert(uid(1), "2020-W02", 1, False), as_user=uid(1))
    assert sql("SELECT count(*) FROM usage_weekly", as_user=uid(2)) == ["0"]
    sql("DELETE FROM usage_weekly")


def test_the_release_numbers_for_a_seeded_cohort(sql):
    start, later = week(6), week(2)                                          # later = start + 4 weeks
    sql(upsert(uid(1), start, 3, True) + upsert(uid(1), later, 1, False)     # acted first, came back in week 4
        + upsert(uid(2), start, 1, True, "app")                              # acted first, gone
        + upsert(uid(3), start, 0, False)                                    # visited, never acted
        + upsert(uid(4), week(4), 1, False))                                 # week 4 has only just begun: not reported yet
    rows = sql(open(os.path.join(ROOT, "scripts", "wama.sql")).read())
    got = {tuple(r.split("|")[:2]): float(r.split("|")[2]) for r in rows}
    assert got[("wama", start)] == 2 and got[("wama", later)] == 1
    assert ("w4_retention_pct", week(4)) not in got
    assert got[("activation_pct", "all")] == 50.0
    assert got[("w4_retention_pct", start)] == 33.3
    sql("DELETE FROM usage_weekly")


def test_deleting_the_account_removes_its_counts(sql):
    sql(upsert(uid(3), "2020-W03", 1, False))
    sql(f"DELETE FROM auth.users WHERE id='{uid(3)}'")
    assert sql(f"SELECT count(*) FROM usage_weekly WHERE user_id='{uid(3)}'") == ["0"]
