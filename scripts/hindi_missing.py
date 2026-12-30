#!/usr/bin/env python3
"""Count the fixed English text on pages that has no Hindi entry in js/i18n/hi.js.

    python3 scripts/hindi_missing.py                  # total and the 15 worst pages
    python3 scripts/hindi_missing.py dashboard        # every missing string on matching pages

Only text written in the HTML is counted (text, placeholder, aria-label, title). Text that scripts build is covered by
tests/i18n-coverage.test.js instead. Files that are only in iCloud are skipped and reported, not downloaded.
"""
import os
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FOLDERS = ("html", "calculators")
ATTRS = ("placeholder", "aria-label", "title")


class Text(HTMLParser):
    def __init__(self):
        super().__init__()
        self.skip = 0
        self.found = []

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "svg", "template", "code"):
            self.skip += 1
        if not self.skip:
            self.found += [v for k, v in attrs if k in ATTRS and v]

    def handle_endtag(self, tag):
        if tag in ("script", "style", "svg", "template", "code") and self.skip:
            self.skip -= 1

    def handle_data(self, data):
        if not self.skip:
            self.found.append(data)


def keys():
    source = (ROOT / "js/i18n/hi.js").read_text(encoding="utf-8")
    return {m.group(2).replace("\\'", "'") for m in re.finditer(r"""(?:^|[{,])\s*(['"])((?:\\.|(?!\1).)*)\1\s*:""", source, re.M)}


def missing(path, known):
    parser = Text()
    parser.feed(path.read_text(encoding="utf-8", errors="ignore"))
    texts = (" ".join(t.split()) for t in parser.found)
    return sorted({t for t in texts if re.search(r"[A-Za-z]{3}", t) and t not in known})


def main(argv):
    known, results, skipped = keys(), {}, 0
    for folder in FOLDERS:
        for path in sorted((ROOT / folder).rglob("*.html")):
            if getattr(os.stat(path), "st_flags", 0) & 0x40000000:
                skipped += 1
                continue
            results[path.relative_to(ROOT).as_posix()] = missing(path, known)
    if argv:
        for page, texts in results.items():
            if any(a in page for a in argv):
                print(f"{page}: {len(texts)}")
                for t in texts:
                    print(f"  {t[:120]}")
        return 0
    print(f"Missing Hindi: {len({t for v in results.values() for t in v})} different strings on {sum(1 for v in results.values() if v)} of {len(results)} pages"
          + (f" ({skipped} cloud-only pages skipped)" if skipped else ""))
    for page, texts in sorted(results.items(), key=lambda kv: -len(kv[1]))[:15]:
        print(f"{len(texts):5}  {page}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
