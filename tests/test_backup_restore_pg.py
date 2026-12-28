"""Restore drill on a real PostgreSQL: scripts/backup_db.sh, then the restore command from its comment, into an empty database."""
import os
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from test_usage_sql import STUB, find, pytestmark, uid  # noqa: E402,F401


def test_rows_and_row_security_come_back(tmp_path):
    with tempfile.TemporaryDirectory(dir="/tmp", prefix="pg") as d:
        env = dict(os.environ, LC_ALL="C", PGHOST=d, PGUSER="postgres", PGPASSWORD="x", PGDATABASE="postgres",
                   BACKUP_PASSPHRASE="drill", PATH=f"{Path(find('pg_dump')).parent}:{os.environ['PATH']}")

        def sh(cmd, text=None):
            r = subprocess.run(cmd, input=text, capture_output=True, text=True, env=env, timeout=120)
            assert r.returncode == 0, r.stderr[-800:]
            return r

        def psql(db, text):
            return sh([find("psql"), "-d", db, "-XqAt"], text)

        sh([find("initdb"), "-D", f"{d}/data", "-U", "postgres", "--auth=trust"])
        subprocess.run([find("pg_ctl"), "-D", f"{d}/data", "-l", f"{d}/log", "-w", "-o", f"-c listen_addresses='' -k {d}", "start"],
                       check=True, env=env, timeout=60, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        try:
            psql("postgres", STUB + f"INSERT INTO auth.users VALUES ('{uid(1)}');"
                 "CREATE TABLE public.goals (user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE, name text);"
                 "ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;"
                 "CREATE POLICY own ON public.goals USING (auth.uid() = user_id);"
                 f"INSERT INTO public.goals VALUES ('{uid(1)}', 'घर ₹ \"quoted\"');")
            out = sh(["bash", str(ROOT / "scripts" / "backup_db.sh"), str(tmp_path)]).stdout.strip()
            psql("postgres", "CREATE DATABASE scratch;")
            plain = sh(["openssl", "enc", "-d", "-aes-256-cbc", "-pbkdf2", "-iter", "600000", "-pass", "env:BACKUP_PASSPHRASE", "-in", out]).stdout
            restored = psql("scratch", plain)          # an empty database has no auth schema: note what that costs
            assert psql("scratch", "SELECT name FROM public.goals;").stdout.strip() == 'घर ₹ "quoted"'
            assert psql("scratch", "SELECT relrowsecurity FROM pg_class WHERE relname = 'goals';").stdout.strip() == "t"
            missing_auth = 'schema "auth" does not exist' in restored.stderr
            policies = psql("scratch", "SELECT count(*) FROM pg_policies WHERE tablename = 'goals';").stdout.strip()
            assert missing_auth and policies == "0"   # why the drill comment says to restore into a Supabase project
        finally:
            subprocess.run([find("pg_ctl"), "-D", f"{d}/data", "-m", "immediate", "stop"], env=env, timeout=60, capture_output=True)
