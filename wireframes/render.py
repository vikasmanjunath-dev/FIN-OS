#!/usr/bin/env python3
"""Render screens.json to greyscale HTML (html/) and per-screen specs (specs/)."""
import json, pathlib, html, re
W = pathlib.Path('wireframes'); d = json.loads((W/'screens.json').read_text())
(W/'html').mkdir(exist_ok=True); (W/'specs').mkdir(exist_ok=True)
act = [s for s in d['screens'] if s.get('status') != 'deprecated']
nxt = {}
for f in d['flows']:
    for a, b in zip(f['steps'], f['steps'][1:]): nxt.setdefault(a, []).append((b, f['name']))
name = {s['id']: s['title'] for s in act}
(W/'html/wf.css').write_text('''body{margin:0;font:16px/1.5 system-ui,sans-serif;color:#111;background:#fff;padding:16px;max-width:960px;margin-inline:auto}
section,header{border:1px solid #999;border-radius:4px;padding:12px;margin-block:12px}
header{background:#eee}.p{border:2px solid #111}.btn{display:inline-block;min-height:44px;line-height:44px;padding:0 16px;background:#333;color:#fff;text-decoration:none;border-radius:4px}
a{color:#111}small{color:#555}li{margin-block:4px}h1{font-size:1.5rem}h2{font-size:1rem;margin:0 0 4px}
''')
E = html.escape
for s in act:
    out = [f'<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{s["id"]} {E(s["title"])}</title><link rel="stylesheet" href="wf.css"></head>',
           f'<body data-screen="{s["id"]}"><header><a href="index.html">All screens</a> <small>{s["id"]} · {s["archetype"]} · {E(s["job"])}</small></header><main><h1>{E(s["h1"])}</h1>']
    for z in s['zones'][1:]:
        c = re.sub(r'\[\[.*?\]\]', '', z['content']).strip(' ,')
        main = z['id'] == s.get('primary_zone')
        out.append(f'<section{" class=\"p\"" if main else ""}><h2>{z["id"]} {E(z["name"])}</h2><p>{E(c)}</p>')
        if main:
            to = nxt.get(s['id'], [(None, '')])[0][0]
            out.append(f'<a class="btn" href="{to}.html">{E(s["primary"])}</a>' if to else f'<span class="btn">{E(s["primary"])}</span>')
        out.append('</section>')
    if nxt.get(s['id']):
        out.append('<section><h2>Goes to</h2><ul>' + ''.join(f'<li><a href="{b}.html">{E(name[b])}</a></li>' for b, _ in nxt[s['id']]) + '</ul></section>')
    (W/'html'/f'{s["id"]}.html').write_text('\n'.join(out) + '\n</main></body></html>\n')
    s['html'] = f'{s["id"]}.html'
    (W/'specs'/f'{s["id"]}.md').write_text(f"# {s['id']} {s['title']} ({s['archetype']})\n\nJob: {s['job']}. Primary: {s.get('primary') or 'none'}.\n\n```text\n" +
        ''.join(f"{z['id']} {z['name']:8} {z['content']}\n" for z in s['zones']) + f"```\n\nRequired states: {', '.join(s['states'])}.\n" +
        ''.join(f"\n- {n['id']} ({n['type']}): {n['text']}" for n in s.get('annotations', [])) + '\n')
(W/'html/index.html').write_text('<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>FIN-OS wireframes</title><link rel="stylesheet" href="wf.css"></head><body data-screen="P-01"><main><h1>FIN-OS wireframes</h1><ul>'
    + ''.join(f'<li><a href="{s["id"]}.html">{s["id"]} {E(s["title"])}</a></li>' for s in act) + '</ul></main></body></html>\n')
(W/'screens.json').write_text(json.dumps(d, ensure_ascii=False, indent=1))
print(len(act), 'rendered')
