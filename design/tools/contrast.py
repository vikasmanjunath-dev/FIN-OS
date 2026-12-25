#!/usr/bin/env python3
"""contrast.py - WCAG 2.2 contrast for design tokens. Stdlib only.
Reads custom properties from a tokens file. Values may be #rgb, #rrggbb or light-dark(a, b).
Usage: python contrast.py tokens.css --pair text:bg --pair muted:alt:4.5 --pair accent:bg:3
       pair = foreground:background[:minimum ratio, default 4.5]
Raw colours work too: --pair "#fff:accent". Exit 1 if any pair is below its minimum."""
import re, sys, argparse

def hexrgb(h):
    h = h.strip().lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))

def lum(rgb):
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = map(f, rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b

def ratio(a, b):
    la, lb = sorted((lum(hexrgb(a)), lum(hexrgb(b))), reverse=True)
    return (la + 0.05) / (lb + 0.05)

def tokens(path):
    out = {}
    for name, val in re.findall(r"(--[\w-]+)\s*:\s*([^;]+);", open(path, encoding="utf8").read()):
        val = val.strip()
        m = re.match(r"light-dark\(\s*(#[0-9a-fA-F]{3,6})\s*,\s*(#[0-9a-fA-F]{3,6})\s*\)", val)
        if m:
            out[name[2:]] = (m.group(1), m.group(2))
        elif re.fullmatch(r"#[0-9a-fA-F]{3,6}", val):
            out[name[2:]] = (val, val)
    return out

def pick(t, key):
    return t[key] if key in t else (key, key)  # raw hex allowed

ap = argparse.ArgumentParser()
ap.add_argument("tokens")
ap.add_argument("--pair", action="append", required=True)
a = ap.parse_args()
t = tokens(a.tokens)
bad = 0
print(f"{'pair':<22}{'light':>8}{'dark':>8}  min  result")
for p in a.pair:
    parts = p.split(":")
    fg, bg = parts[0], parts[1]
    need = float(parts[2]) if len(parts) > 2 else 4.5
    (fl, fd), (bl, bd) = pick(t, fg), pick(t, bg)
    rl, rd = ratio(fl, bl), ratio(fd, bd)
    ok = rl >= need and rd >= need
    bad += not ok
    print(f"{fg + ' on ' + bg:<22}{rl:8.2f}{rd:8.2f}  {need:<4} {'pass' if ok else 'FAIL'}")
sys.exit(1 if bad else 0)
