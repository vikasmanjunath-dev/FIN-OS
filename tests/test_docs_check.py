"""Tests for tools/docs_check.py and tools/gen_indexes.py: every gate must be able to fail."""
import os
import ast, importlib.util, pathlib
import pytest

ROOT = pathlib.Path(__file__).resolve().parents[1]


def load(name):
    spec = importlib.util.spec_from_file_location(name, ROOT / "tools" / f"{name}.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


chk, gen = load("docs_check"), load("gen_indexes")
HEAD = ("# DOC-90 T\nVersion: 1  Status: D\nOwner: o  Reader: r  Answers: a\nClassification: internal\n"
        "Source of truth: x\nCurrent as of: today\n")
TAIL = "\n## Document control\n"


def run(tmp_path, monkeypatch, files, **kw):
    monkeypatch.chdir(tmp_path)
    for name, text in files.items():
        p = tmp_path / "docs" / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(text if isinstance(text, bytes) else text.encode())
    errors, warns, *_ = chk.check("docs", **kw)
    return "\n".join(errors), "\n".join(warns)


def test_clean_suite_document_passes(tmp_path, monkeypatch):
    body = "## Part one\n| FR-01 | x |\nsee FR-01 [a](#part-one) [b](<b c.md>) [d](b%20c.md) [w](https://x.in)\n`[no](gone.md) FR-77`\n"
    assert run(tmp_path, monkeypatch, {"a.md": HEAD + body + TAIL, "b c.md": "# b\n"})[0] == ""


@pytest.mark.parametrize("body,expect", [
    ("[x](gone.md)", "broken link"), ("[x](#nope)", "broken anchor"), ("see FR-99", "never defined"),
    ("| FR-01 | a |\n| FR-01 | b |", "also defined"), ("```\nopen", "unclosed code fence"),
    ("key AKIA" + "A" * 16, "leak term"), ("```\nAKIA" + "B" * 16 + "\n```", "leak term")])
def test_each_fault_is_an_error(tmp_path, monkeypatch, body, expect):
    assert expect in run(tmp_path, monkeypatch, {"a.md": HEAD + body + "\n" + TAIL})[0]


def test_missing_header_control_and_duplicate_number(tmp_path, monkeypatch):
    errors = run(tmp_path, monkeypatch, {"a.md": "# DOC-90 T\n", "b.md": "# DOC-90 U\n"})[0]
    assert "header lacks 'Status'" in errors and "no 'Document control'" in errors and "already used" in errors


def test_legacy_ids_warn_but_broken_links_fail(tmp_path, monkeypatch):
    errors, warns = run(tmp_path, monkeypatch, {"old.md": "see E-01 [x](gone.md)\n"})
    assert "E-01" not in errors and "E-01" in warns and "broken link" in errors


def test_bad_inputs_never_pass(tmp_path, monkeypatch):
    assert "no Markdown" in run(tmp_path, monkeypatch, {"x.txt": ""})[0]
    assert "cannot read" in run(tmp_path, monkeypatch, {"a.md": b"\xff\xfe\x00"})[0]
    assert "cannot read" in run(tmp_path, monkeypatch, {}, doc_map="docs/none.yml")[0]
    assert "missing document" in run(tmp_path, monkeypatch, {"m.yml": "src/*: [gone.md]\n"}, doc_map="docs/m.yml")[0]
    assert chk.main(["--root", "no-such-folder"]) == 2


def test_stale_check_reports_git_failure(tmp_path, monkeypatch):
    head = HEAD.replace("Current as of: today", "Current as of: abcdef1")
    warns = run(tmp_path, monkeypatch, {"a.md": head + TAIL, "m.yml": "src/*: [a.md]\n"}, doc_map="docs/m.yml")[1]
    assert "staleness not checked" in warns


def test_routes_methods_prefix_and_multiline():
    src = ("r = APIRouter(prefix='/v1')\n@r.get(\n  '/a')\ndef a(): pass\n"
           "@app.route('/b', methods=['GET','POST'])\ndef b(): pass\n@app.websocket(path='/ws')\ndef c(): pass\n")
    assert gen.py_routes(ast.parse(src)) == [("GET", "/v1/a"), ("GET", "/b"), ("POST", "/b"), ("WEBSOCKET", "/ws")]


def test_env_reads_include_helpers():
    src = ("import os\ndef _ttl(n, d): return int(os.getenv(n, d))\nx=_ttl('TTL_A', 5)\ny=os.environ['B_B']\n"
           "z=os.environ.get('C_C', 'v')\n")
    assert sorted(gen.env_reads(ast.parse(src))) == [("B_B", None), ("C_C", "'v'"), ("TTL_A", "5")]


def test_sql_tables_ignore_comments():
    sql = "-- create table no (\n/* create table no2 ( */\nCREATE TABLE IF NOT EXISTS public.yes (id int);"
    assert gen.sql_tables(sql) == ["yes"]


def test_secret_defaults_never_published():
    text = "".join(gen.build().values())
    assert not chk.SECRETS[-1].search(text)


def test_committed_indexes_match_the_code(monkeypatch):
    monkeypatch.chdir(ROOT)
    assert gen.main(["--check"]) == 0


def test_offloaded_file_is_retried_then_reported(tmp_path, monkeypatch, capsys):
    calls = []

    def cancelled(*a, **k):
        calls.append(1)
        raise OSError(89, "Operation canceled", "x.py")

    monkeypatch.setattr("builtins.open", cancelled)
    monkeypatch.setattr(gen.time, "sleep", lambda s: None)
    with pytest.raises(OSError):
        gen.read("x.py")
    assert len(calls) == 4
    monkeypatch.setattr(gen, "build", lambda *a: gen.read("x.py"))
    assert gen.main(["--check"]) == 2
    assert "x.py" in capsys.readouterr().out


def test_password_in_a_url_default_is_hidden(tmp_path, monkeypatch):
    (tmp_path / "app.py").write_text(
        'import os\nos.getenv("REDIS_URL", "redis://u:hunter2@h:6379")\n'
        'os.getenv("SMTP_PASS", "s3cret")\nos.getenv("PLAIN_URL", "http://localhost:8000")\n')
    monkeypatch.chdir(tmp_path)
    out = gen.build()["docs/ops/ENV_SWITCHES.md"]
    assert "hunter2" not in out and "s3cret" not in out
    assert "http://localhost:8000" in out


def test_generator_works_from_another_folder(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    assert gen.main(["--check"]) in (0, 1)
    assert os.getcwd() == gen.ROOT


def test_subsection_does_not_redefine_its_parent(tmp_path):
    (tmp_path / "a.md").write_text("# x\n## 2. FR-01 Auth\n### FR-01.1 Login\n")
    errors, warns, _, ids = chk.check(str(tmp_path))
    assert ids == 1 and not [w for w in warns if "also defined" in w]


def test_legacy_undefined_ids_are_one_line_per_file(tmp_path):
    (tmp_path / "a.md").write_text("# x\nsee E-03 and F-06 and R-05\n")
    warns = chk.check(str(tmp_path))[1]
    assert len([w for w in warns if "never defined" in w]) == 1 and "3 IDs" in "".join(warns)
