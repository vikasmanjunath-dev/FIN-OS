#!/usr/bin/env python3
"""Every page under bad conditions. Outside hosts are blocked. Exit 1 if anything is found.

  python3 tests/page_checks.py hostile            saved values replaced by script payloads: does any payload run?
  python3 tests/page_checks.py storage [mode]     badjson | wrongtype | nulls | full | blocked: does a page throw?
  python3 tests/page_checks.py url                script payloads in every query parameter and the fragment
  python3 tests/page_checks.py extreme            calculators with zero/empty/negative/huge input: NaN, Infinity, errors?
  python3 tests/page_checks.py layout             320px with reduced motion: clipped text, endless animation, no skip link?
  --only a,b   limit to pages whose path contains a or b
"""
import json
import os
import re
import sys
from pathlib import Path
from urllib.parse import quote, unquote, urlparse

sys.path.insert(0, str(Path(__file__).resolve().parent))
from smoke_pages import ROOT, list_pages, static_server  # noqa: E402

MINE = r"/^(finos|fin_os|arya|fos[_-])/i.test(k) && !/theme|lang|consent|sw|version|vault/i.test(k)"
DROP = set("length toFixed toLocaleString map join filter slice toString value style target replace split reduce forEach find push keys "
           "entries values round abs max min floor ceil textContent innerHTML classList dataset querySelector addEventListener trim "
           "includes indexOf sort substring padStart getTime parse stringify from some every concat reverse now body head".split())


def fields():
    """Property names that pages interpolate into HTML: the places a saved value could land."""
    found = set()
    for pat in ("js/**/*.js", "html/*.html", "calculators/*/*.html"):
        for f in ROOT.glob(pat):
            if not getattr(f.stat(), "st_flags", 0) & 0x40000000:
                found |= set(re.findall(r"\$\{[^}]*?\b[a-z]\w{0,12}\.([a-zA-Z_]\w{1,20})\b", f.read_text(errors="ignore")))
    return sorted(found - DROP)


HOSTILE = r"""(() => {
  const FIELDS = %s;
  const NUM = /(amount|amt|total|price|value|count|score|pct|percent|rate|^age$|income|expense|target|current|saved|balance|qty|months|years|days|progress|cost|sip|emi|premium|cover|nav|units|invested)/i;
  const DATE = /(date|At$|_at$|time|^ts$|deadline|^due$|updated|created)/;
  const LIST = /(items|list|history|txns|transactions|goals|holdings|entries|records|loans|assets|liabilities|policies|subscriptions|bills|reminders|accounts|funds|stocks|sips|badges|actions|insights|alerts|data)$/i;
  const bad = (k, f) => `"'><img src=x onerror=__hit(/${(k + '~' + f).replace(/[^\w~.:-]/g, '')}/.source)>`;
  function row(k, deep) {
    const o = {};
    for (const f of FIELDS) o[f] = DATE.test(f) ? '2026-12-20' : (deep && LIST.test(f)) ? [row(k, false)] : NUM.test(f) ? 1200 : bad(k, f);
    return o;
  }
  const get = Storage.prototype.getItem, parse = JSON.parse;
  Storage.prototype.getItem = function (k) { return this === window.localStorage && %s ? '"HOSTILE:' + k + '"' : get.call(this, k); };
  JSON.parse = function (t, r) {
    if (typeof t === 'string' && t.startsWith('"HOSTILE:')) { const k = t.slice(9, -1), one = row(k, true); return Object.assign([one, row(k, true)], one); }
    return parse.call(this, t, r);
  };
})();"""

STORAGE = {
    "full": "Storage.prototype.setItem = function () { throw new DOMException('full', 'QuotaExceededError'); };",
    "blocked": "for (const k of ['localStorage','sessionStorage']) Object.defineProperty(window, k, { get() { throw new DOMException('blocked', 'SecurityError'); } });",
    **{m: "(() => { const get = Storage.prototype.getItem; Storage.prototype.getItem = function (k) { return %s ? %s : get.call(this, k); }; })();"
          % (MINE, json.dumps(v)) for m, v in (("badjson", "{oops"), ("wrongtype", "12"), ("nulls", "[null]"))},
}

FILL = """(v) => {
  for (const e of document.querySelectorAll('input')) {
    if (!['number', 'text', 'tel', ''].includes(e.getAttribute('type') || '') || e.readOnly || e.disabled) continue;
    if (e.type !== 'number' && !/^-?[\\d,.\\s₹%]+$/.test(e.value || '')) continue;
    e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true }));
  }
  for (const b of document.querySelectorAll('button')) if (/calculat|compute|analy[sz]e|compare|simulate/i.test(b.textContent)) { try { b.click(); } catch {} } }"""
SHOWN = r"""() => { const m = document.body.innerText.match(/.{0,30}(\bNaN\b|Infinity|\bundefined\b|\[object Object\]).{0,15}/); return m ? m[0].replace(/\s+/g, ' ') : null; }"""
CASES = {"zero": "0", "empty": "", "negative": "-5000", "huge": "999999999999", "decimal": "1234.567"}


# 320px (the width at 200% zoom on a phone): text or controls cut off where nothing scrolls.
CLIPPED = r"""()=>{const w=document.documentElement.clientWidth, bad=[];
 for(const e of document.body.querySelectorAll('button,a[href],input,select,h1,h2,h3,p,label,li,td,span,div')){
  if(e.closest('[aria-hidden="true"]')) continue;   // decoration, such as a ticker that stands still
  if(!(/^(BUTTON|A|INPUT|SELECT)$/.test(e.tagName)||[...e.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim().length>2))) continue;
  const r=e.getBoundingClientRect(); if(!r.width||!r.height||r.left>=w-4||r.left<0||r.right<=w+8) continue;
  if(!e.checkVisibility({opacityProperty:true,visibilityProperty:true})) continue;
  let p=e.parentElement,scroll=false; while(p&&p!==document.body){const st=getComputedStyle(p); if(/auto|scroll/.test(st.overflowX)||st.animationName!=='none'){scroll=true;break} p=p.parentElement}
  if(!scroll) bad.push(e.tagName.toLowerCase()+(e.classList.length?'.'+[...e.classList].slice(0,2).join('.'):'')+'+'+Math.round(r.right-w)+' '+(e.textContent||'').trim().slice(0,24));
 }
 return bad.length?[bad.length,bad[0]]:null}"""
# With reduced motion asked for, nothing should still be looping; keyboard users need a way past the navigation.
STILL = r"""() => document.getAnimations().filter(a => a.playState === 'running' && a.effect && a.effect.getTiming().iterations === Infinity)
  .map(a => a.animationName || 'script').filter((n, i, all) => all.indexOf(n) === i).slice(0, 3).join(',')"""
SKIP_LINK = r"""() => !document.querySelector('nav, .sidebar, aside') || [...document.querySelectorAll('a[href^="#"]')].some(a => /skip/i.test(a.textContent))"""


def payload_query():
    """Every query-parameter name some script reads, each carrying a script payload, plus the same in the fragment."""
    names = set()
    for pat in ("js/**/*.js", "html/*.html", "calculators/*/*.html", "*.html"):
        for f in ROOT.glob(pat):
            if not getattr(f.stat(), "st_flags", 0) & 0x40000000:
                src = f.read_text(errors="ignore")
                if "URLSearchParams" in src or "searchParams" in src:
                    names |= set(re.findall(r"\.get\(\s*['\"]([A-Za-z_][\w-]{0,30})['\"]\s*\)", src))
    bad = lambda n: quote(f"\"'><img src=x onerror=__hit(/url~{n}/.source)>", safe="")
    return "?" + "&".join(f"{n}={bad(n)}" for n in sorted(names)) + "#" + bad("hash")


def run(kind, mode, only):
    from playwright.sync_api import sync_playwright
    pages = [str(p.relative_to(ROOT)) for p in list_pages(only)]
    if kind == "extreme":
        pages = [p for p in pages if p.startswith("calculators/")]
    modes = [mode] if mode else list(STORAGE) if kind == "storage" else [None]
    suffix = payload_query() if kind == "url" else ""
    found = 0
    with static_server() as base, sync_playwright() as pw:
        exe = os.environ.get("PW_CHROME")        # use another installed build when Playwright's own is missing
        browser = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch(channel="chromium")
        for m in modes:
            small = {"viewport": {"width": 320, "height": 640}, "reduced_motion": "reduce"} if kind == "layout" else {}
            ctx = browser.new_context(service_workers="block", **small)
            ctx.set_default_timeout(45_000)
            ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
            hits, where = {}, [""]
            if kind in ("hostile", "url"):
                ctx.expose_binding("__hit", lambda source, tag: hits.setdefault(unquote(urlparse(source["frame"].url).path.lstrip("/")), set()).add(tag))
                if kind == "hostile":
                    ctx.add_init_script(HOSTILE % (json.dumps(fields()), MINE))
            elif kind == "storage":
                ctx.add_init_script(STORAGE[m])
            for rel in pages:
                where[0], bad = rel, []
                for case in (CASES if kind == "extreme" else [None]):
                    page, errors = ctx.new_page(), []
                    page.on("pageerror", lambda e, errors=errors: errors.append(f"{e.name}: {e.message}"[:100] + " @ " + next(
                        (ln.strip().split("/", 3)[-1][:50] for ln in (e.stack or "").split("\n") if "http" in ln), "")))
                    page.on("dialog", lambda d: d.dismiss())
                    try:
                        page.goto(f"{base}/{quote(rel)}{suffix}", wait_until="domcontentloaded")
                        page.wait_for_timeout(1500 if case is None else 500)
                        if case is not None:
                            before = page.evaluate(SHOWN)
                            page.evaluate(FILL, CASES[case])
                            page.wait_for_timeout(600)
                            shown = page.evaluate(SHOWN)
                            if shown and not before:
                                bad.append(f"{case}: {shown}")
                        if kind == "layout":
                            clipped, moving = page.evaluate(CLIPPED), page.evaluate(STILL)
                            bad += [f"clipped {clipped}"] if clipped else []
                            bad += [f"still moving: {moving}"] if moving else []
                            bad += [] if page.evaluate(SKIP_LINK) else ["no skip link"]
                        if errors and kind not in ("hostile", "url", "layout"):
                            bad.append(f"{case or ''} {errors[0]}".strip())
                    except Exception as e:  # noqa: BLE001
                        print(f"  SKIP {rel} {str(e).splitlines()[0][:60]}", flush=True)
                    page.close()
                if rel in hits:
                    bad += sorted(hits[rel])[:5]
                if bad:
                    found += 1
                    print(f"FOUND {m or kind} {rel} {bad[:2]}", flush=True)
            ctx.close()
        browser.close()
    print(f"DONE {kind}: {found} page(s) with findings out of {len(pages)}")
    return 1 if found else 0


if __name__ == "__main__":
    args = sys.argv[1:]
    only = None
    if "--only" in args:
        i = args.index("--only")
        only = args[i + 1].split(",")
        del args[i:i + 2]
    if not args or args[0] not in ("hostile", "url", "storage", "extreme", "layout"):
        sys.exit(__doc__)
    os.chdir(ROOT)
    sys.exit(run(args[0], args[1] if len(args) > 1 else None, only))
