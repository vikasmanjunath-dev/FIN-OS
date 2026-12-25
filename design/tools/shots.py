#!/usr/bin/env python3
"""Screenshot matrix + layout checks. Usage:
  python shots.py URL_OR_FILE [--out shots] [--axe path/to/axe.min.js] [--widths 320,390,700,820,860,1280,1920]
For each width x {light,dark} it saves a full-page PNG, and records: horizontal overflow,
console errors, failed requests. Extra runs: reduced motion, forced colours. Exits 1 on any finding."""
import argparse, os, sys, json, pathlib
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("target")
ap.add_argument("--out", default="shots")
ap.add_argument("--axe", default="")
ap.add_argument("--widths", default="320,390,700,820,860,1280,1920")
a = ap.parse_args()
url = a.target if "://" in a.target else "file://" + os.path.abspath(a.target)
out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
widths = [int(w) for w in a.widths.split(",") if w.strip()]
findings = []

OVERFLOW = "() => ({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth})"

def open_page(b, w, **ctx):
    pg = b.new_page(viewport={"width": w, "height": 900}, **ctx)
    pg.on("console", lambda m: m.type == "error" and findings.append(f"console error @{w}: {m.text[:120]}"))
    pg.on("requestfailed", lambda r: findings.append(f"request failed @{w}: {r.url[:100]}"))
    pg.goto(url, wait_until="load")
    return pg

with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True)
    for scheme in ("light", "dark"):
        for w in widths:
            pg = open_page(b, w, color_scheme=scheme)
            m = pg.evaluate(OVERFLOW)
            if m["sw"] > m["cw"]:
                findings.append(f"horizontal overflow @{w} {scheme}: scrollWidth {m['sw']} > clientWidth {m['cw']}")
            pg.screenshot(path=str(out / f"{scheme}-{w}.png"), full_page=True)
            if a.axe and w in (390, 1280):
                pg.add_script_tag(path=a.axe)
                res = pg.evaluate("async () => (await axe.run(document, {runOnly: ['wcag2a','wcag2aa','wcag21aa','wcag22aa']})).violations.map(v => ({id: v.id, impact: v.impact, n: v.nodes.length}))")
                for v in res:
                    findings.append(f"axe @{w} {scheme}: {v['id']} ({v['impact']}) x{v['n']}")
            pg.close()
    for label, ctx in (("reduced-motion", {"reduced_motion": "reduce"}), ("forced-colors", {"forced_colors": "active"})):
        pg = open_page(b, 1280, **ctx)
        pg.screenshot(path=str(out / f"{label}-1280.png"), full_page=True)
        pg.close()
    b.close()

print(f"saved {len(list(out.glob('*.png')))} screenshots to {out}/")
for f in findings:
    print("FINDING ", f)
print("FAIL" if findings else "OK", f"({len(findings)} findings)")
sys.exit(1 if findings else 0)
