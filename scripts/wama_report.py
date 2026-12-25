#!/usr/bin/env python3
"""Weekly markdown report from the CSV export of scripts/wama.sql (columns: metric, period, value).

    python3 scripts/wama_report.py export.csv > report.md
"""
import csv
import sys


def report(rows):
    by = {}
    for r in rows:
        by.setdefault(r["metric"], {})[r["period"]] = float(r["value"])
    out = ["# Weekly money-action report", "", "Signed-in people with counting on only, so these are floors.", ""]
    weeks = sorted(by.get("wama", {}))
    out += ["## Weekly active money actors", ""]
    if not weeks:
        out.append("No actions recorded yet.")
    else:
        out += ["| Week | People | Change |", "|---|---|---|"]
        prev = None
        for w in weeks:
            n = by["wama"][w]
            out.append(f"| {w} | {n:g} | {'-' if prev is None else f'{n - prev:+g}'} |")
            prev = n
    act = by.get("activation_pct", {}).get("all")
    out += ["", "## Activation", "", "Not available yet." if act is None else f"{act:g}% acted in their first session."]
    ret = by.get("w4_retention_pct", {})
    out += ["", "## Week-4 retention", ""]
    if not ret:
        out.append("No group is four weeks old yet.")
    else:
        out += ["| Start week | Still active |", "|---|---|"] + [f"| {w} | {ret[w]:g}% |" for w in sorted(ret)]
    return "\n".join(out) + "\n"


def main(argv):
    if len(argv) != 2:
        print(__doc__, file=sys.stderr)
        return 2
    with open(argv[1], newline="", encoding="utf-8-sig") as f:
        sys.stdout.write(report(csv.DictReader(f)))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
