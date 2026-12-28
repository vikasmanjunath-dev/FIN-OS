#!/usr/bin/env python3
"""Mechanical checks for the documentation suite. Stdlib only.

Usage: python3 tools/docs_check.py [--root docs] [--map docs/DOC_MAP.yml]
                                   [--leak-terms FILE] [--allow-dir NAME]
Exit 1 on any ERROR, 2 on bad input. WARN lines are advisory.

Suite documents (first line "# DOC-nn ...") are held to every rule. Older documents have their own
local numbering and no header block, so for them ID and header findings are warnings.
"""
import argparse, fnmatch, os, re, subprocess, sys
from urllib.parse import unquote

PREFIXES = "BR FR NFR BRULE EPIC US AC UC SP D OQ A R F E CR TH CL API".split()  # T-nnn belong to planning/
P = "|".join(PREFIXES)
ID_RE = re.compile(rf"\b(?:{P})-\d{{2,3}}\b")
ROW_DEF = re.compile(rf"^\|\s*\**((?:{P})-\d{{2,3}})\**(?:\s*,[^|]*)?\s*\|")
HEAD_DEF = re.compile(rf"^#{{1,4}}\s+(?:\d+\.\s+)?((?:{P})-\d{{2,3}})(?![\w.]*\d)")
LINK_RE = re.compile(r"\[(?:[^\]]|\][^(])*?\]\((<[^>]+>|[^)\s]+)(?:\s+\"[^\"]*\")?\)")
CODE_SPAN = re.compile(r"(`+)(?:(?!\1).)+\1")
FENCE_RE = re.compile(r"^\s*(`{3,}|~{3,})")
VAGUE = re.compile(r"\b(accurate|fast|secure|robust|production[- ]ready|state[- ]of[- ]the[- ]art|reliable|scalable)\b", re.I)
SECRETS = [re.compile(p) for p in (
    r"AKIA[0-9A-Z]{16}", r"-----BEGIN [A-Z ]*PRIVATE KEY-----\s*$", r"gh[pousr]_[A-Za-z0-9]{36}",
    r"xox[baprs]-[A-Za-z0-9-]{10,}", r"sk-(?:or-v1-|ant-)?[A-Za-z0-9_-]{32,}",
    r"eyJ[A-Za-z0-9_-]{20,}\.eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}")]
HISTORICAL = {"agent-notes", "audit", "archive", "review", "voice"}  # see docs/README.md
FIELDS = ("Version", "Status", "Owner", "Reader", "Answers", "Classification", "Source of truth", "Current as of")


def md_files(root):
    for d, ds, fs in os.walk(root):
        ds[:] = sorted(x for x in ds if x not in HISTORICAL)
        for f in sorted(fs):
            if f.endswith(".md"):
                yield os.path.join(d, f)


def read(path):
    with open(path, encoding="utf8") as fh:
        return fh.read()


def prose(text):
    """Yield (line_number, line, in_fence); the last item is (0, "", unclosed)."""
    fence = ""
    for n, line in enumerate(text.splitlines(), 1):
        m = FENCE_RE.match(line)
        if m and (not fence or (m.group(1).startswith(fence) and line.strip() == m.group(1))):
            fence = "" if fence else m.group(1)
            continue
        yield n, line, bool(fence)
    yield 0, "", bool(fence)


def anchors(text):
    found, seen = set(), {}
    for _, line, fenced in prose(text):
        m = None if fenced else re.match(r"^#{1,6}\s+(.*?)\s*#*$", line)
        if m:
            s = re.sub(r"[^\w\- ]", "", re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", m.group(1)).lower()).replace(" ", "-")
            found.add(f"{s}-{seen[s]}" if s in seen else s)
            seen[s] = seen.get(s, 0) + 1
        found.update(re.findall(r"<a\s+(?:id|name)=[\"']([^\"']+)", line))
    return found


def check(root, leak_terms=None, allow_dirs=(), doc_map=None):
    errors, warns, defined, referenced, numbers, rules = [], [], {}, [], {}, []
    if doc_map:
        try:
            for line in read(doc_map).splitlines():
                m = re.match(r"^([^#\s]\S*):\s*\[(.*)\]$", line.strip())
                if m:
                    rules.append((m.group(1), [d.strip() for d in m.group(2).split(",")]))
                elif line.strip() and not line.lstrip().startswith("#"):
                    errors.append(f"{doc_map}: unreadable line: {line.strip()[:60]}")
        except OSError as e:
            errors.append(f"{doc_map}: cannot read ({e.strerror})")
        base = os.path.dirname(doc_map)
        for _, docs in rules:
            errors += [f"{doc_map}: names a missing document {d}" for d in docs
                       if not os.path.exists(os.path.join(base, d))]
    leak = list(SECRETS)
    if leak_terms:
        try:
            leak += [re.compile(l.strip(), re.I) for l in read(leak_terms).splitlines()
                     if l.strip() and not l.startswith("#")]
        except (OSError, re.error) as e:
            errors.append(f"{leak_terms}: cannot use ({e})")
    files = list(md_files(root))
    if not files:
        errors.append(f"{root}: no Markdown files found")
    changed_since = {}
    for path in files:
        rel = os.path.relpath(path).replace("\\", "/")
        try:
            text = read(path)
        except (OSError, UnicodeError) as e:
            errors.append(f"{rel}: cannot read ({e})")
            continue
        suite = re.match(r"# DOC-(\d+)\b", text)
        strict = errors if suite else warns
        head = "\n".join(text.splitlines()[:12])
        if suite:
            if suite.group(1) in numbers:
                errors.append(f"{rel}: DOC-{suite.group(1)} already used by {numbers[suite.group(1)]}")
            numbers[suite.group(1)] = rel
            errors += [f"{rel}: header lacks '{f}'" for f in FIELDS if f"{f}:" not in head]
            if not re.search(r"^## Document control", text, re.M):
                errors.append(f"{rel}: no 'Document control' section")
        for n, line, fenced in prose(text):
            if n == 0:
                if fenced:
                    errors.append(f"{rel}: unclosed code fence")
                break
            parts = rel.split("/")
            if not any(d in parts for d in allow_dirs):
                errors += [f"{rel}:{n}: leak term /{rx.pattern}/" for rx in leak if rx.search(line)]
            if fenced:
                continue
            bare = CODE_SPAN.sub(" ", line)
            for link in LINK_RE.findall(bare):
                link = link.strip("<>")
                if re.match(r"^[a-z][a-z0-9+.-]*:", link, re.I):
                    continue
                target, _, frag = link.partition("#")
                dest = os.path.normpath(os.path.join(os.path.dirname(path), unquote(target))) if target else path
                if not os.path.exists(dest):
                    errors.append(f"{rel}:{n}: broken link {link}")
                elif frag and dest.endswith(".md"):
                    try:
                        if unquote(frag).lower() not in anchors(read(dest)):
                            strict.append(f"{rel}:{n}: broken anchor {link}")
                    except (OSError, UnicodeError):
                        errors.append(f"{rel}:{n}: cannot read {target}")
            m = ROW_DEF.match(line) or HEAD_DEF.match(line)
            if m:
                i = m.group(1)
                if i in defined:
                    strict.append(f"{rel}:{n}: ID {i} also defined at {defined[i]}")
                defined.setdefault(i, f"{rel}:{n}")
            referenced += [(x, rel, n, strict) for x in ID_RE.findall(bare)]
            if VAGUE.search(bare) and not re.search(r"\d", line) and len(line) > 20 and "Banned" not in line:
                warns.append(f"{rel}:{n}: quality word without a number: {line.strip()[:70]}")
            if re.search(r"\[UNKNOWN|\bTODO\b|\bTBD\b", bare):
                warns.append(f"{rel}:{n}: open placeholder")
        stamp = re.search(r"Current as of:\s*([0-9a-f]{7,40})\b", head)
        if stamp and rules:
            commit = stamp.group(1)
            if commit not in changed_since:
                try:
                    changed_since[commit] = subprocess.run(
                        ["git", "-c", "core.fsmonitor=false", "diff", "--name-only", "--relative", f"{commit}..HEAD"],
                        capture_output=True, text=True, check=True, timeout=120).stdout.splitlines()
                except (OSError, subprocess.SubprocessError):
                    changed_since[commit] = None
            if changed_since[commit] is None:
                warns.append(f"{rel}: staleness not checked (git could not compare with {commit})")
                continue
            for glob, docs in rules:
                if any(fnmatch.fnmatch(c, glob) for c in changed_since[commit]) and any(
                        rel.endswith("/" + d) for d in docs):
                    warns.append(f"{rel}: stale, sources matching {glob} changed since {commit}")
    reported, legacy = set(), {}
    for i, rel, n, sink in referenced:
        if i not in defined and (i, rel) not in reported:
            reported.add((i, rel))
            if sink is errors:
                sink.append(f"{rel}:{n}: ID {i} referenced but never defined")
            else:  # older documents number things locally: one line per file
                legacy.setdefault(rel, []).append(i)
    warns += [f"{rel}: {len(ids)} IDs referenced but never defined (local numbering?): {', '.join(ids[:5])}"
              for rel, ids in legacy.items()]
    return errors, warns, len(files), len(defined)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--root", default="docs")
    ap.add_argument("--leak-terms")
    ap.add_argument("--allow-dir", action="append", default=[])
    ap.add_argument("--map")
    a = ap.parse_args(argv)
    if not os.path.isdir(a.root):
        print(f"ERROR {a.root}: not a folder", file=sys.stderr)
        return 2
    errors, warns, nf, ni = check(a.root, a.leak_terms, a.allow_dir, a.map)
    for w in warns:
        print("WARN ", w)
    for e in errors:
        print("ERROR", e)
    print(f"{nf} files, {ni} IDs defined, {len(errors)} errors, {len(warns)} warnings")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
