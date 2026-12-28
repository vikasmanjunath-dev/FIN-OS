"""The local services must not be open to other web pages or machines: no wildcard CORS, no Flask debugger, no 0.0.0.0."""
import os
import pathlib
import re

SERVICES = pathlib.Path(__file__).resolve().parent.parent / "services"
SKIP = re.compile(r"venv|node_modules|site-packages|__pycache__|/tests?/")


def walk():
    # Prune virtual environments while walking: filtering afterwards crawls hundreds of thousands of files (and downloads iCloud ones).
    for root, dirs, files in os.walk(SERVICES):
        dirs[:] = [d for d in dirs if "venv" not in d and d not in ("node_modules", "site-packages", "__pycache__")]
        yield from (pathlib.Path(root) / f for f in files if f.endswith(".py"))


def sources():
    return [p for p in walk() if not SKIP.search(str(p)) and not getattr(p.stat(), "st_flags", 0) & 0x40000000]


def offenders(pattern):
    return [f"{p.relative_to(SERVICES)}:{i}" for p in sources()
            for i, line in enumerate(p.read_text(errors="ignore").splitlines(), 1)
            if re.search(pattern, line.split("#")[0])]


def test_no_wildcard_cors():
    assert offenders(r'allow_origins\s*=\s*\[\s*"\*"|CORS\(app\)') == []


def test_no_debugger_or_network_wide_bind():
    assert offenders(r"debug\s*=\s*True|host\s*=\s*[\"']0\.0\.0\.0[\"']") == []


def test_rag_engine_refuses_writes_from_other_sites():
    import ast
    tree = ast.parse((SERVICES / "rag-engine" / "server.py").read_text())
    keep = [n for n in tree.body if (isinstance(n, ast.Assign) and getattr(n.targets[0], "id", "") in ("_ORIGINS", "_LOCAL_ORIGIN"))
            or (isinstance(n, ast.FunctionDef) and n.name == "origin_may_write")]
    ns = {"re": re, "os": __import__("os")}
    exec(compile(ast.Module(body=keep, type_ignores=[]), "server", "exec"), ns)
    ok = ns["origin_may_write"]
    assert ok("POST", None) and ok("POST", "http://localhost:8000") and ok("POST", "https://finos1.vercel.app")
    assert ok("GET", "https://evil.example") and not ok("POST", "https://evil.example") and not ok("POST", "null")
