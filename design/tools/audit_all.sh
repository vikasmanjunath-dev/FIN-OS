#!/bin/sh
# Usage: audit_all.sh SITE_DIR NAME  -> design/evidence/NAME.json (all pages, 4 parallel parts)
cd "$(dirname "$0")/../.." || exit 1
dir=$1; name=$2; tmp=design/evidence/parts_$name; mkdir -p "$tmp"
ls index.html login.html 404.html html/*.html > "$tmp/pages"
for i in 0 1 2 3; do
  python3 design/tools/audit_pages.py "$dir" "$tmp/$i.json" $(awk -v i=$i 'NR%4==i' "$tmp/pages") >"$tmp/$i.log" 2>&1 &
done
wait
python3 - "$tmp" "design/evidence/$name.json" <<'PY'
import json, sys, glob
res, tot = {}, {}
for f in glob.glob(sys.argv[1] + '/*.json'): res.update(json.load(open(f)))
json.dump(res, open(sys.argv[2], 'w'), indent=1)
for runs in res.values():
    for m in runs.values():
        for v in m.get('axe', []): tot[v['id']] = tot.get(v['id'], 0) + v['n']
print('pages', len(res), 'axe nodes', tot)
print('overflow', sorted(p for p, r in res.items() if any(m.get('over', 0) > 0 for m in r.values())))
print('failed loads', sum('fail' in m for r in res.values() for m in r.values()))
PY
