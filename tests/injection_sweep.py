#!/usr/bin/env python3
"""Every page, every saved value hostile: report where stored text becomes HTML.

Any finos_/arya_/portfolioai_ key reads back as a payload, in three shapes (list, object, plain string), so no key or
page has to be listed by hand. Tabs are clicked so lazy views draw too.

    python3 tests/injection_sweep.py [--log FILE] [path-substring ...]      # exit 0 = no payload ran
"""
import asyncio
import datetime as dt
import json
import os
import re
import sys
from urllib.parse import quote

from playwright.async_api import async_playwright

from smoke_pages import ROOT, list_pages, static_server

# Reports the element that received the markup, which is what a fix needs.
BAD = ('"\'><img src=x-inj onerror="var e=this.parentElement,w=e.closest(\'[id],[class]\')||e,u=w.parentElement;'
       "(window.__inj=window.__inj||[]).push((w.id?'#'+w.id:w.tagName+'.'+w.className)+' < '+(u?(u.id?'#'+u.id:u.className):''))\">")
SOON = (dt.date.today() + dt.timedelta(days=12)).isoformat()
PAST = (dt.date.today() - dt.timedelta(days=40)).isoformat()

TEXT = ("name title label note notes desc description category merchant fundName fund bank institution symbol sym coin "
        "city goal content answer text msg message reason source provider scheme platform holder series unit sector "
        "company broker purpose tag status icon emoji color freq cycle kind type priority question summary headline").split()
NUMBERS = ("amount target target_amount saved value price qty quantity grams buyPrice avg_price premium principal "
           "monthlyAmount annualAmount emi rate progress score balance cost units nav invested sip").split()
DATES = {"date": PAST, "startDate": PAST, "buyDate": PAST, "deadline": SOON, "target_date": SOON, "nextDate": SOON,
         "renewal_date": SOON, "dueDate": SOON, "ts": PAST, "timestamp": PAST, "created_at": PAST}
ENUMS = ("status", "freq", "cycle", "kind", "type", "priority")


def leaf(keep_enums):
    d = {k: BAD for k in TEXT if not (keep_enums and k in ENUMS)}
    d.update({k: 5000 for k in NUMBERS})
    d.update(DATES)
    d["id"] = 1
    if keep_enums:
        d.update(status="active", freq="monthly", cycle="monthly", type="expense")
    return d


def shapes():
    for keep in (False, True):
        item = leaf(keep)
        obj = dict(item)
        for k in ("holdings", "items", "goals", "policies", "transactions", "messages", "list", "entries", "runs"):
            obj[k] = [item]
        obj["weeks"] = {"2026-W52": item}
        yield f"list{'-enum' if keep else ''}", json.dumps([item, item])
        yield f"object{'-enum' if keep else ''}", json.dumps(obj)
    yield "string", BAD
    quoted = dict(leaf(True), **{k: ATTR for k in TEXT if k not in ENUMS})
    yield "list-attr", json.dumps([quoted, quoted])
    # Fields a page assumes are numbers, records nested inside records, and object keys that are printed as labels.
    words = dict(leaf(True), **{k: BAD for k in NUMBERS})
    yield "list-numbers", json.dumps([words, words])
    deep = dict(leaf(True))
    deep.update({k: [dict(leaf(True))] for k in ("lots", "history", "members", "payments", "installments", "tags")})
    yield "list-nested", json.dumps([deep])
    yield "map", json.dumps({BAD: 5000, "food": {BAD: 5000}, "categories": {BAD: 5000}, "prices": {BAD: 5000}})


INIT = """(() => {
  const V = %s, real = Storage.prototype.getItem;
  // Settings that only switch features on or off stay as they are, or pages would not render at all.
  const KEEP = /theme|consent|onboard|vault|lang|hindi|font|seen|cache_version|sb-|supabase/i;
  Storage.prototype.getItem = function (k) {
    return /^(finos|arya|portfolioai)[_-]/i.test(k) && !KEEP.test(k) ? V : real.call(this, k);
  };
})();"""

SKIP = re.compile(r"(fonts\.(googleapis|gstatic)\.com|images\.unsplash\.com|//(localhost|127\.0\.0\.1):(5\d{3}|8\d{3}|11434))/")
TABS = "[role=tab], [data-tab], .asp-tab, .tab, .tab-btn, summary, button[aria-expanded=false]"
# Fires the handlers a broken-out attribute would have added.
POKE = """() => { for (const n of ['mouseover', 'focus']) document.querySelectorAll(`[on${n}]`).forEach(
  e => e.dispatchEvent(new Event(n))); }"""
# No angle bracket: this one only runs where a value can close an attribute.
ATTR = ("\"' onmouseover=\"(window.__inj=window.__inj||[]).push('attr '+this.tagName+'.'+this.className)\" "
        "onfocus=\"(window.__inj=window.__inj||[]).push('attr '+this.tagName+'.'+this.className)\" x=\"")


async def visit(browser, base, page, shape, value, found, gate):
    rel = page.relative_to(ROOT).as_posix()
    async with gate:
        ctx = await browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
        try:
            await ctx.add_init_script(INIT % json.dumps(value))
            # Web fonts, photos and local backends are not what is under test, and waiting for them times pages out.
            await ctx.route(SKIP, lambda route: route.abort())
            pg = await ctx.new_page()
            await pg.goto(f"{base}/{quote(rel)}", wait_until="domcontentloaded", timeout=180_000)
            await pg.wait_for_timeout(1500)
            await pg.evaluate("window.AryaSidebar && AryaSidebar.open()")
            await pg.wait_for_timeout(300)
            for tab in (await pg.query_selector_all(TABS))[:30]:
                try:
                    await tab.evaluate("e => e.click()")
                    await pg.wait_for_timeout(120)
                except Exception:  # noqa: BLE001  (a click that reloads the page ends the walk)
                    break
            await pg.evaluate(POKE)
            await pg.wait_for_timeout(500)
            for hit in await pg.evaluate("window.__inj || []"):
                found.setdefault((rel, hit), shape)
        except Exception as e:  # noqa: BLE001
            found.setdefault((rel, f"ERROR {type(e).__name__}"), shape)
        finally:
            await ctx.close()


async def launch(pw):
    """PW_EXECUTABLE names a browser to use when the one this Playwright version expects is not installed."""
    path = os.environ.get("PW_EXECUTABLE")
    return await pw.chromium.launch(**({"executable_path": path} if path else {"channel": "chromium"}))


async def sweep(pages, log):
    """Ten pages at a time, every shape, written as it goes: a stopped run resumes where it left off."""
    done = set()
    if log and os.path.exists(log):
        done = {line.rstrip("\n").split("\t")[1] for line in open(log, encoding="utf-8") if line.startswith("done\t")}
    todo = [p for p in pages if p.relative_to(ROOT).as_posix() not in done]
    found, gate = {}, asyncio.Semaphore(2)
    out = open(log, "a", encoding="utf-8") if log else sys.stdout
    with static_server() as base:
        async with async_playwright() as pw:
            browser = await launch(pw)
            only = os.environ.get("SWEEP_SHAPES", "")    # comma-separated shape names; empty means all
            for i in range(0, len(todo), 10):
                chunk, part = todo[i:i + 10], {}
                for shape, value in [x for x in shapes() if not only or x[0] in only.split(",")]:
                    await asyncio.gather(*(visit(browser, base, p, shape, value, part, gate) for p in chunk))
                for (rel, hit), shape in sorted(part.items()):
                    out.write(f"hit\t{rel}\t{shape}\t{hit[:90]}\n")
                for p in chunk:
                    rel = p.relative_to(ROOT).as_posix()
                    if not any(r == rel and h.startswith("ERROR") for r, h in part):    # an unloaded page is retried next run
                        out.write(f"done\t{rel}\n")
                out.flush()
                found.update(part)
            await browser.close()
    return found


if __name__ == "__main__":
    args = sys.argv[1:]
    log = None
    if args[:1] == ["--log"]:
        log, args = args[1], args[2:]
    pages = list_pages(args or None)
    found = asyncio.run(sweep(pages, log))
    print(f"{len(pages)} pages, {len(found)} findings this run")
    sys.exit(1 if found else 0)
