#!/usr/bin/env python3
"""token_lint.py - checks that stylesheets use the design tokens. Stdlib only.
Usage: python token_lint.py --tokens tokens.css[,tokens.addendum.css] [--allow "#fff,#000"] [--runtime flip-delay,flip-duration] [--strict] file1.css file2.css ...
ERROR (exit 1): var(--x) with no definition and no fallback, outline removed with no :focus-visible
WARN: raw colour outside the tokens file, tokens never used, transition: all, 100vw, px font sizes,
      !important, no prefers-reduced-motion block while animations exist.
--strict turns raw-colour warnings into errors."""
import re, sys, argparse, collections

COLOR = re.compile(r"#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch)\(")

def strip_comments(s):
    return re.sub(r"/\*.*?\*/", lambda m: re.sub(r"[^\n]", " ", m.group(0)), s, flags=re.S)

ap = argparse.ArgumentParser()
ap.add_argument("--tokens", required=True, help="tokens file, or comma list: tokens.css,tokens.addendum.css")
ap.add_argument("--allow", default="")
ap.add_argument("--strict", action="store_true")
ap.add_argument("--runtime", default="", help="comma list of variable names (without --) set at runtime")
ap.add_argument("files", nargs="+")
a = ap.parse_args()
allow = {x.strip().lower() for x in a.allow.split(",") if x.strip()}
runtime = {"--" + x.strip().lstrip("-") for x in a.runtime.split(",") if x.strip()}
tok_src = "\n".join(strip_comments(open(p.strip(), encoding="utf8").read()) for p in a.tokens.split(",") if p.strip())
defined = set(re.findall(r"(--[\w-]+)\s*:", tok_src))
used = collections.Counter()
needs = set()
errors, warns = [], []
raw = collections.defaultdict(list)
anim = reduced = focus_vis = False
bps = collections.Counter()

for path in a.files:
    src = strip_comments(open(path, encoding="utf8").read())
    defined |= set(re.findall(r"(--[\w-]+)\s*:", src))
    for n, line in enumerate(src.splitlines(), 1):
        for m in re.finditer(r"var\((--[\w-]+)\s*(,)?", line):
            used[m.group(1)] += 1
            if not m.group(2):
                needs.add(m.group(1))
        for m in COLOR.finditer(line):
            tok = m.group(0).lower()
            if tok in allow:
                continue
            raw[path].append((n, tok, line.strip()[:90]))
        if "!important" in line:
            warns.append(f"{path}:{n}: !important")
        if re.search(r"transition\s*:\s*all\b", line):
            warns.append(f"{path}:{n}: transition: all (list the properties)")
        if "100vw" in line:
            warns.append(f"{path}:{n}: 100vw includes the scrollbar width")
        if re.search(r"font-size\s*:\s*[\d.]+px", line):
            warns.append(f"{path}:{n}: font size in px (use a type token or rem)")
        if re.search(r"outline\s*:\s*(none|0)\b", line):
            errors.append(f"{path}:{n}: outline removed")
        for m in re.finditer(r"@media[^{]*\(\s*(?:max|min)-width\s*:\s*(\d+)px", line):
            bps[int(m.group(1))] += 1
    if re.search(r"animation(-name)?\s*:|@keyframes", src):
        anim = True
    if "prefers-reduced-motion" in src:
        reduced = True
    if ":focus-visible" in src:
        focus_vis = True

undefined = sorted(v for v in needs if v not in defined and v not in runtime)
for v in undefined:
    errors.append(f"var({v}) is used but never defined")
unused = sorted(d for d in defined if d not in used and d.startswith("--"))
if unused:
    warns.append(f"{len(unused)} tokens defined but never used: " + ", ".join(unused[:12]) + (" ..." if len(unused) > 12 else ""))
for path, rows in raw.items():
    for n, tok, ctx in rows:
        (errors if a.strict else warns).append(f"{path}:{n}: raw colour {tok}  | {ctx}")
if anim and not reduced:
    errors.append("animations exist but no prefers-reduced-motion block")
if any("outline removed" in e for e in errors) and not focus_vis:
    errors.append("no :focus-visible rule")

for w in warns: print("WARN ", w)
for e in errors: print("ERROR", e)
print(f"tokens defined {len(defined)}, used {len(used)}, raw colour literals {sum(len(v) for v in raw.values())}, "
      f"breakpoints {dict(sorted(bps.items()))}, errors {len(errors)}, warnings {len(warns)}")
sys.exit(1 if errors else 0)
