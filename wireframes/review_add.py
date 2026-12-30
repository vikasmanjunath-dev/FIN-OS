"""Merge reviewed screens into reviewed.json: python3 review_add.py <<< '{"P-01": {...}}'"""
import json, pathlib, sys
f = pathlib.Path(__file__).with_name('reviewed.json')
d = json.loads(f.read_text()) if f.exists() else {}
d.update(json.load(sys.stdin))
f.write_text(json.dumps(d, ensure_ascii=False, indent=1))
print(len(d), 'reviewed')
