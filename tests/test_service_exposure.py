"""The local services must not be open to other web pages or machines: no wildcard CORS, no Flask debugger, no 0.0.0.0."""
import pathlib
import re

SERVICES = pathlib.Path(__file__).resolve().parent.parent / "services"
SKIP = re.compile(r"venv|node_modules|site-packages|__pycache__|/tests?/")


def sources():
    return [p for p in SERVICES.rglob("*.py") if not SKIP.search(str(p)) and not getattr(p.stat(), "st_flags", 0) & 0x40000000]


def offenders(pattern):
    return [f"{p.relative_to(SERVICES)}:{i}" for p in sources()
            for i, line in enumerate(p.read_text(errors="ignore").splitlines(), 1)
            if re.search(pattern, line.split("#")[0])]


def test_no_wildcard_cors():
    assert offenders(r'allow_origins\s*=\s*\[\s*"\*"|CORS\(app\)') == []


def test_no_debugger_or_network_wide_bind():
    assert offenders(r"debug\s*=\s*True|host\s*=\s*[\"']0\.0\.0\.0[\"']") == []
