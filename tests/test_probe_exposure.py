"""scripts/probe_exposure.sh against a local server: exit 0 only when the site is up and every private path is 404."""
import functools
import http.server
import os
import shutil
import socketserver
import subprocess
import threading

import pytest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pytestmark = pytest.mark.skipif(not (shutil.which("bash") and shutil.which("curl")), reason="bash and curl needed")
SITE = ["index.html", "html/dashboard.html", "js/finos-context.js"]


def probe(folder):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass

    with socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(folder))) as srv:
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        try:
            return subprocess.run(["bash", os.path.join(ROOT, "scripts", "probe_exposure.sh"), f"http://127.0.0.1:{srv.server_address[1]}"],
                                  capture_output=True, text=True, timeout=120)
        finally:
            srv.shutdown()


def build(folder, files):
    for f in files:
        p = folder / f
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text("x")


def test_clean_site_passes(tmp_path):
    build(tmp_path, SITE)
    p = probe(tmp_path)
    assert p.returncode == 0, p.stdout


def test_one_private_file_fails_and_is_named(tmp_path):
    build(tmp_path, SITE + ["voiceagent/.finos_key.pem"])
    p = probe(tmp_path)
    assert p.returncode == 1 and "EXPOSED 206 /voiceagent/.finos_key.pem" in p.stdout.replace("EXPOSED 200", "EXPOSED 206")


def test_missing_site_page_is_reported_down(tmp_path):
    build(tmp_path, SITE[:-1])
    p = probe(tmp_path)
    assert p.returncode == 1 and "DOWN 404 /js/finos-context.js" in p.stdout
