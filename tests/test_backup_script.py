"""scripts/backup_db.sh with a stub pg_dump: the file is encrypted, restores byte for byte, and a failed dump leaves nothing."""
import os
import shutil
import subprocess

import pytest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT = os.path.join(ROOT, "scripts", "backup_db.sh")
pytestmark = pytest.mark.skipif(not (shutil.which("bash") and shutil.which("openssl")), reason="bash and openssl needed")


def run(tmp_path, stub, out_dir):
    (tmp_path / "pg_dump").write_text("#!/bin/sh\n" + stub + "\n")
    (tmp_path / "pg_dump").chmod(0o755)
    env = dict(os.environ, PATH=f"{tmp_path}:{os.environ['PATH']}", PGHOST="h", PGUSER="u", PGPASSWORD="p", BACKUP_PASSPHRASE="test-pass")
    return subprocess.run(["bash", SCRIPT, str(out_dir)], env=env, capture_output=True, text=True, timeout=60)


def test_round_trip(tmp_path):
    p = run(tmp_path, "echo 'INSERT secret-row;'", tmp_path / "out")
    assert p.returncode == 0, p.stderr
    f = p.stdout.strip()
    assert b"secret-row" not in open(f, "rb").read()
    d = subprocess.run(["openssl", "enc", "-d", "-aes-256-cbc", "-pbkdf2", "-iter", "600000", "-pass", "pass:test-pass", "-in", f],
                       capture_output=True, timeout=60)
    assert d.stdout == b"INSERT secret-row;\n"
    assert subprocess.run(["shasum", "-a", "256", "-c", f + ".sha256"], cwd=os.path.dirname(f), capture_output=True, timeout=60).returncode == 0


def test_failed_dump_leaves_no_file(tmp_path):
    assert run(tmp_path, "echo partial; exit 1", tmp_path / "out").returncode != 0
    assert os.listdir(tmp_path / "out") == []


def test_refuses_to_write_inside_the_repository(tmp_path):
    assert run(tmp_path, "echo x", os.path.join(ROOT, "scripts")).returncode == 2
