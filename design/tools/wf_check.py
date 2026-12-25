#!/usr/bin/env python3
"""wf_check.py: wireframe gates G1-G12. Python 3.8+, standard library only.
Usage: python3 wf_check.py screens.json [--html DIR] [--specs DIR] [--json-out]
Exit code 1 when any ERROR is found."""
import argparse, json, os, re, sys
from html.parser import HTMLParser

# archetype slug -> (ID, states every screen of that archetype must list)
WEB = {
 "landing": ("WA-01", "default"), "product": ("WA-02", "default"),
 "pricing": ("WA-03", "default"), "about": ("WA-04", "default"),
 "contact": ("WA-05", "default validation submitting success error"),
 "docs": ("WA-06", "default no_results"), "article": ("WA-07", "default"),
 "listing": ("WA-08", "default loading no_results error"),
 "detail": ("WA-09", "default loading error unavailable"),
 "cart": ("WA-10", "default empty error"),
 "checkout": ("WA-11", "default validation submitting error success"),
 "auth": ("WA-12", "default validation submitting error"),
 "onboarding": ("WA-13", "default error"),
 "dashboard": ("WA-14", "default loading empty error partial"),
 "table": ("WA-15", "default loading empty no_results error"),
 "record": ("WA-16", "default loading validation submitting error success denied"),
 "settings": ("WA-17", "default validation success error denied"),
 "wizard": ("WA-18", "default validation submitting error success"),
 "tracking": ("WA-19", "default loading error expired"),
 "legal": ("WA-20", "default"), "system": ("WA-21", "default"),
 "booking": ("WA-22", "default loading empty error success"),
 "inbox": ("WA-23", "default loading empty error"),
 "report": ("WA-24", "default loading empty error"),
 "chat": ("WA-25", "default empty error"),
 "player": ("WA-26", "default loading error"),
}
APP = {
 "intro": ("SA-01", "default"), "auth": ("SA-02", "default validation submitting error"),
 "home": ("SA-03", "default loading empty error offline"),
 "browse": ("SA-04", "default loading no_results error offline"),
 "detail": ("SA-05", "default loading error unavailable"),
 "map": ("SA-06", "default loading error offline"),
 "checkout": ("SA-07", "default validation submitting error success"),
 "booking": ("SA-08", "default loading empty error success"),
 "capture": ("SA-09", "default denied error"),
 "list": ("SA-10", "default loading empty error offline"),
 "form": ("SA-11", "default validation submitting error success"),
 "profile": ("SA-12", "default loading error"), "settings": ("SA-13", "default success error"),
 "inbox": ("SA-14", "default loading empty error offline"),
 "chat": ("SA-15", "default empty error offline"),
 "live": ("SA-16", "default loading error offline"),
 "summary": ("SA-17", "default loading empty error offline"),
 "job": ("SA-18", "default loading error offline success"),
 "player": ("SA-19", "default loading error offline"),
 "system": ("SA-20", "default"), "permission": ("SA-21", "default denied"),
 "sheet": ("SA-22", "default"),
}
# domain slug -> (required web archetypes, required app archetypes)
DOMAINS = {
 "saas": ("landing pricing auth onboarding dashboard table record settings docs legal system", "auth home inbox settings system"),
 "logistics": ("landing tracking auth dashboard table record booking settings legal system", "auth permission job live capture list settings system"),
 "hr_erp": ("auth dashboard table record wizard inbox report settings legal system", "auth home inbox form profile settings system"),
 "fintech": ("landing product auth onboarding wizard dashboard table checkout settings legal system", "intro auth permission home summary checkout list profile settings system"),
 "devtools": ("landing docs pricing auth dashboard table settings legal system", ""),
 "ai": ("landing pricing auth chat settings legal system", "auth chat settings system"),
 "ecommerce": ("landing listing detail cart checkout auth tracking settings contact legal system", "auth home browse detail checkout list profile system"),
 "marketplace": ("landing listing detail booking checkout inbox auth table record settings contact legal system", "auth home browse detail booking checkout chat inbox profile system"),
 "food": ("landing listing detail cart checkout tracking auth legal system", "auth permission home browse detail checkout live list profile system"),
 "travel": ("landing listing detail booking checkout tracking auth contact legal system", "auth home browse detail booking checkout list system"),
 "edtech": ("landing listing detail auth onboarding dashboard player table settings legal system", "auth intro home detail player summary profile settings system"),
 "media": ("landing listing article player auth checkout settings legal system", "auth home browse detail player settings system"),
 "health": ("landing listing detail booking auth wizard record inbox settings contact legal system", "auth permission home booking list detail chat settings system"),
 "realestate": ("landing listing detail booking wizard auth table record settings legal system", "auth home browse detail map booking inbox profile system"),
 "mobility": ("landing tracking auth dashboard table booking settings legal system", "auth permission home map booking live checkout list job profile settings system"),
 "gov": ("landing wizard tracking record auth contact docs settings legal system", "auth home form list inbox profile system"),
 "portfolio": ("landing listing detail about contact article legal system", ""),
}
STATES = set("default loading empty no_results partial error offline success validation submitting denied unavailable expired".split())
GENERIC = {"submit", "click here", "learn more", "get started", "ok", "read more", "click"}
PLACE = re.compile(r"lorem|ipsum|john doe|jane doe|\bacme\b|feature (one|two|three)|example\.com|(your|some) (text|title|name|copy) here|\btext here\b|heading here|button text|\buntitled\b|sample text|\bx{3,}\b|\b1234\b|\btbd\b", re.I)
STOCK = re.compile(r"\b(unlock|elevate|supercharge|seamless(ly)?|streamline|empower|effortless(ly)?|leverage|revolutioni[sz]e|game-changing|next-generation|cutting-edge|world-class|robust|all-in-one)\b", re.I)
NAMED = set("red orange yellow green blue purple pink teal cyan magenta navy maroon olive lime aqua fuchsia indigo violet brown gold coral salmon crimson turquoise tomato orchid plum khaki tan beige azure".split())
GATES = {"G1": "IDs and schema", "G2": "One primary action, labels", "G3": "State coverage", "G4": "Placeholder and copy scan",
         "G5": "Flow graph", "G6": "Domain coverage", "G7": "Target sizes", "G8": "Viewports and zone ranks",
         "G9": "Accessibility structure", "G10": "Greyscale lock", "G11": "Cross-links", "G12": "Spec coverage"}
R = []
def err(g, where, msg): R.append(("ERROR", g, where, msg))
def warn(g, where, msg): R.append(("WARN", g, where, msg))
def info(g, where, msg): R.append(("INFO", g, where, msg))

def strings(s):
    for k in ("title", "job", "h1", "primary"):
        if isinstance(s.get(k), str): yield k, s[k]
    for x in s.get("secondary", []): yield "secondary", str(x)
    for z in s.get("zones", []): yield "zone " + str(z.get("id")), str(z.get("content", ""))
    for n in s.get("annotations", []): yield "note " + str(n.get("id")), str(n.get("text", ""))

def check_json(d):
    for k in ("project", "domain", "surfaces", "screens", "flows"):
        if k not in d: err("G1", "root", "missing key " + k)
    doms, surf = d.get("domain", []), d.get("surfaces", [])
    for x in doms:
        if x not in DOMAINS and x != "custom": err("G1", "root", "unknown domain " + str(x))
    ids = {}
    for s in d.get("screens", []):
        sid = str(s.get("id", "?"))
        if not re.fullmatch(r"[POS]-\d{2,3}", sid): err("G1", sid, "id must match P-nn, S-nn or O-nn"); continue
        if sid in ids: err("G1", sid, "duplicate id"); continue
        ids[sid] = s
        plat = s.get("platform")
        if plat not in ("web", "app"): err("G1", sid, "platform must be web or app"); continue
        if (sid[0] == "P" and plat != "web") or (sid[0] == "S" and plat != "app"): err("G1", sid, "id prefix does not match platform")
        if s.get("archetype") not in (WEB if plat == "web" else APP): err("G1", sid, "unknown archetype " + str(s.get("archetype")))
    act = {i: s for i, s in ids.items() if s.get("status", "active") == "active" and s.get("archetype") in (WEB if s.get("platform") == "web" else APP)}
    for sid, s in act.items():
        plat, arch = s["platform"], s["archetype"]
        zones = s.get("zones", [])
        zid = [z.get("id") for z in zones]
        # G2
        pr = str(s.get("primary", "")).strip()
        if not pr and arch != "legal":
            if s.get("no_primary_reason"): info("G2", sid, "no primary: " + s["no_primary_reason"])
            else: err("G2", sid, "no primary action (or give no_primary_reason)")
        for lab in [pr] + [str(x) for x in s.get("secondary", [])]:
            if lab.lower() in GENERIC: err("G2", sid, "generic label: " + lab)
            elif lab and len(lab.split()) < 2: warn("G2", sid, "single-word label: " + lab)
        if len(s.get("secondary", [])) > 3: warn("G2", sid, "more than 3 secondary actions")
        if pr and s.get("primary_zone") not in zid: err("G2", sid, "primary_zone is not a zone id")
        if len(str(s.get("job", "")).split()) < 2: err("G2", sid, "job must be a verb phrase")
        # G3
        have = set(s.get("states", []))
        miss = [x for x in (WEB if plat == "web" else APP)[arch][1].split() if x not in have]
        if miss: err("G3", sid, "missing states: " + ", ".join(miss))
        for x in have - STATES: warn("G3", sid, "unknown state " + x)
        # G4
        for where, t in strings(s):
            if "TODO(content)" in t: info("G4", sid, "TODO(content) in " + where); continue
            m = PLACE.search(t)
            if m: err("G4", sid, "placeholder '%s' in %s" % (m.group(0), where))
            if chr(8212) in t: warn("G4", sid, "em dash in " + where)
            m = STOCK.search(t)
            if m: warn("G4", sid, "stock word '%s' in %s" % (m.group(0), where))
        # G7
        for c in s.get("controls", []):
            need = (48 if "android" in s.get("platforms", []) else 44) if plat == "app" else (44 if any(int(v) <= 768 for v in s.get("viewports", [1280])) else 24)
            if min(c.get("w", 999), c.get("h", 999)) < need: err("G7", sid, "target %s is %sx%s, needs %s" % (c.get("name"), c.get("w"), c.get("h"), need))
        # G8
        vp = [int(v) for v in s.get("viewports", [])]
        if plat == "web" and not (any(v <= 480 for v in vp) and any(v >= 1024 for v in vp)): err("G8", sid, "web screen needs a viewport <= 480 and one >= 1024")
        if plat == "app" and not s.get("platforms"): warn("G8", sid, "app screen lists no platforms")
        ranks = sorted(z.get("rank", 0) for z in zones)
        if ranks != list(range(1, len(zones) + 1)): err("G8", sid, "zone ranks must be unique integers 1..n")
        if len(set(zid)) != len(zid): err("G8", sid, "duplicate zone ids")
        if len(zones) < 2: warn("G8", sid, "fewer than 2 zones")
        # G9 (json level)
        if plat == "web" and not str(s.get("h1", "")).strip(): err("G9", sid, "web screen needs an h1 text")
        ann = s.get("annotations", [])
        seen = set()
        for n in ann:
            nid = str(n.get("id", ""))
            if not re.fullmatch(r"N-" + re.escape(sid) + r"-\d{2}", nid) or nid in seen: err("G1", sid, "bad or duplicate annotation id " + nid)
            seen.add(nid)
            if n.get("type") not in list("BVDAECQ"): err("G1", sid, "annotation type " + nid)
            if n.get("zone") not in zid: err("G1", sid, "annotation %s points to unknown zone" % nid)
            if n.get("type") == "Q": info("G9", sid, "open question " + nid)
    # G5
    fl = d.get("flows", [])
    fids, used, nonlast = set(), set(), set()
    for f in fl:
        fid = str(f.get("id", "?"))
        if not re.fullmatch(r"F-\d{2,3}", fid) or fid in fids: err("G1", fid, "bad or duplicate flow id")
        fids.add(fid)
        st = f.get("steps", [])
        if len(st) < 2: err("G5", fid, "flow needs at least 2 steps")
        for i, x in enumerate(st):
            if x not in act: err("G5", fid, "step %s is not an active screen" % x)
            used.add(x)
            if i < len(st) - 1: nonlast.add(x)
        if not f.get("unhappy"): err("G5", fid, "flow has no unhappy path")
        for u in f.get("unhappy", []):
            m = re.fullmatch(r"([POS]-\d{2,3})(?::(\w+))?", str(u.get("to", "")))
            if not m or m.group(1) not in act: err("G5", fid, "unhappy 'to' is not a known screen: %s" % u.get("to")); continue
            if m.group(2) and m.group(2) not in act[m.group(1)].get("states", []): err("G5", fid, "unhappy state %s not listed on %s" % (m.group(2), m.group(1)))
            if u.get("at") not in act: err("G5", fid, "unhappy 'at' is not a known screen: %s" % u.get("at"))
            used.add(u.get("at"))
    for sid, s in act.items():
        if sid not in used and s["archetype"] not in ("legal", "system", "sheet") and "system" not in s.get("tags", []): err("G5", sid, "orphan: in no flow")
        if sid in used and sid not in nonlast and not s.get("terminal") and s["archetype"] not in ("legal", "system", "sheet"): warn("G5", sid, "dead end: last step in every flow, mark terminal or add an exit")
    # G6
    waived = {w.get("archetype"): w.get("reason") for w in d.get("waive", [])}
    for dom in doms:
        if dom not in DOMAINS: continue
        for plat, req in zip(("web", "app"), DOMAINS[dom]):
            if plat not in surf: continue
            have = {s["archetype"] for s in act.values() if s["platform"] == plat}
            for a in req.split():
                key = plat + ":" + a
                if a in have: continue
                if waived.get(key): info("G6", dom, "waived %s: %s" % (key, waived[key]))
                else: err("G6", dom, "missing %s screen (%s)" % (key, (WEB if plat == "web" else APP)[a][0]))
    return act

class H(HTMLParser):
    def __init__(s):
        super().__init__(); s.hs, s.issues, s.links, s.text, s.ids, s.lab, s.inputs, s.cur = [], [], [], [], set(), 0, [], []
        s.lang = s.vp = False; s.scr = None; s.labels = set()
    def handle_starttag(s, t, a):
        a = dict(a)
        if t == "html": s.lang = bool(a.get("lang"))
        if t == "meta" and a.get("name") == "viewport": s.vp = True
        if a.get("data-screen"): s.scr = a["data-screen"]
        if len(t) == 2 and t[0] == "h" and t[1].isdigit(): s.hs.append(int(t[1]))
        if t == "img" and "alt" not in a: s.issues.append("img without alt")
        if t == "label":
            s.lab += 1
            if a.get("for"): s.labels.add(a["for"])
        if t in ("input", "select", "textarea") and a.get("type") not in ("hidden", "submit", "button"): s.inputs.append((a, s.lab > 0))
        if t == "a":
            s.links.append(a.get("href", ""))
        if t in ("a", "button"): s.cur.append([t, a, ""])
    def handle_endtag(s, t):
        if t == "label": s.lab -= 1
        if t in ("a", "button") and s.cur:
            k, a, txt = s.cur.pop()
            if not txt.strip() and not a.get("aria-label"): s.issues.append("empty <%s>" % k)
    def handle_data(s, x):
        s.text.append(x)
        if s.cur: s.cur[-1][2] += x

def colours(css):
    out = []
    for m in re.finditer(r"#([0-9a-fA-F]{3,8})\b", css):
        h = m.group(1)
        if len(h) in (3, 4): h = "".join(c * 2 for c in h)
        if len(h) in (6, 8) and not (h[0:2] == h[2:4] == h[4:6]): out.append("#" + m.group(1))
    for m in re.finditer(r"rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)", css):
        if not (m.group(1) == m.group(2) == m.group(3)): out.append(m.group(0))
    for m in re.finditer(r"hsla?\(\s*[\d.]+(?:deg)?[\s,]+([\d.]+)%", css):
        if float(m.group(1)) != 0: out.append(m.group(0))
    for m in re.finditer(r"(?:color|background|border[\w-]*|outline[\w-]*|fill|stroke)\s*:\s*([^;}]*)", css, re.I):
        for w in re.findall(r"[a-z]+", m.group(1).lower()):
            if w in NAMED: out.append(w)
    return out

def check_html(d, act, folder):
    files = sorted(f for f in os.listdir(folder) if f.endswith(".html"))
    seen = set()
    for f in files:
        raw = open(os.path.join(folder, f), encoding="utf-8").read()
        p = H(); p.feed(raw)
        if not p.scr: err("G11", f, "no data-screen attribute");
        elif p.scr not in act: err("G11", f, "data-screen %s is not an active screen" % p.scr)
        else: seen.add(p.scr)
        if p.hs.count(1) != 1: err("G9", f, "needs exactly one h1, found %d" % p.hs.count(1))
        for a, b in zip(p.hs, p.hs[1:]):
            if b > a + 1: err("G9", f, "heading jumps from h%d to h%d" % (a, b))
        if not p.lang: err("G9", f, "html lang missing")
        if not p.vp: err("G9", f, "viewport meta missing")
        for i in p.issues: err("G9", f, i)
        for a, wrapped in p.inputs:
            if not (wrapped or a.get("aria-label") or a.get("aria-labelledby") or (a.get("id") and a["id"] in p.labels)): err("G9", f, "input without label")
        for h in p.links:
            if h in ("#", ""): warn("G11", f, "dead link href=%r" % h)
            elif h.endswith(".html") and not os.path.exists(os.path.join(folder, h)): err("G11", f, "link to missing file " + h)
        css = "\n".join(re.findall(r"<style[^>]*>(.*?)</style>", raw, re.S | re.I) + re.findall(r'style\s*=\s*"([^"]*)"', raw, re.I))
        for l in re.findall(r'<link[^>]*href="([^"]+\.css)"', raw):
            q = os.path.join(folder, l)
            if os.path.exists(q): css += "\n" + open(q, encoding="utf-8").read()
            elif not l.startswith("http"): err("G11", f, "missing stylesheet " + l)
        bad = sorted(set(colours(css)))
        if bad: err("G10", f, "non-grey colour: " + ", ".join(bad[:5]))
        if re.search(r"-gradient\(|(box|text)-shadow\s*:\s*(?!none)|backdrop-filter|filter\s*:\s*blur", css): err("G10", f, "gradient, shadow or blur is not allowed")
        if re.search(r"url\(\s*['\"]?https?:|@import|(src|href)=\"https?:", raw): err("G10", f, "external asset or link")
        t = " ".join(p.text)
        m = PLACE.search(t)
        if m and "TODO(content)" not in m.group(0): err("G4", f, "placeholder '%s' in HTML text" % m.group(0))
    for sid, s in act.items():
        if s.get("html") and not os.path.exists(os.path.join(folder, s["html"])): err("G11", sid, "html file missing: " + s["html"])

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("json"); ap.add_argument("--html"); ap.add_argument("--specs"); ap.add_argument("--json-out", action="store_true", dest="jo")
    a = ap.parse_args()
    d = json.load(open(a.json, encoding="utf-8"))
    act = check_json(d)
    if a.html: check_html(d, act, a.html)
    if a.specs:
        for sid in act:
            p = os.path.join(a.specs, sid + ".md")
            if not os.path.exists(p) or not open(p, encoding="utf-8").read().strip(): err("G12", sid, "spec file missing or empty: " + p)
            elif sid not in open(p, encoding="utf-8").read()[:300]: err("G12", sid, "spec file does not name its id in the header")
    if a.jo: print(json.dumps([dict(zip(("level", "gate", "where", "msg"), r)) for r in R], indent=1))
    else:
        for r in R:
            if r[0] != "INFO": print("%-5s %-3s %-12s %s" % r)
        print()
        for g, n in GATES.items():
            e = sum(1 for r in R if r[1] == g and r[0] == "ERROR"); w = sum(1 for r in R if r[1] == g and r[0] == "WARN")
            skipped = (g in ("G12",) and not a.specs) or (g in ("G10", "G11") and not a.html)
            print("%-4s %-30s %s" % (g, GATES[g], "SKIPPED" if skipped else ("PASS" if not e else "FAIL (%d)" % e) + (" warn %d" % w if w else "")))
        print("\nscreens %d active, flows %d, TODO(content) %d, open questions %d" % (len(act), len(d.get("flows", [])), sum(1 for r in R if r[0] == "INFO" and "TODO" in r[3]), sum(1 for r in R if r[0] == "INFO" and "open question" in r[3])))
    sys.exit(1 if any(r[0] == "ERROR" for r in R) else 0)

if __name__ == "__main__":
    main()
