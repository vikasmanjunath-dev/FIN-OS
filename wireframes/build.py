#!/usr/bin/env python3
"""Build screens.json and the generated docs from pages.json plus the table below. Run from the site root."""
import json, re, html, pathlib, collections
W = pathlib.Path('wireframes'); exec((W/'wf_check.py').read_text().split('GENERIC =')[0].split('WEB = {')[0]); 
src = (W/'wf_check.py').read_text(); ns = {}; exec(src[:src.index('APP = {')], ns); WEB = ns['WEB']
pages = json.loads((W/'pages.json').read_text())

# page|archetype|primary action|job|hub
T = """
index|landing|Create account|Explain FIN-OS and start an account|
login|auth|Sign In|Sign in or create an account|index
onboarding|onboarding|Continue setup|Choose solo or partner planning|login
home|dashboard|Open learning path|Pick today's next money action|onboarding
download|product|Download APK|Install the Android app|index
privacy|legal||Understand where data goes|index
terms|legal||Read the rules of use|index
settings|settings|Save appearance choice|Change account, look and complexity|home
profile|record|Save my profile|Record who you are for personalisation|home
feedback|record|Save feedback|Tell the team what worked|home
tools|listing|Open a tool|Find a planning tool|home
calculators|listing|Open a calculator|Find a calculator|home
foundations|listing|Open Finance 101|Choose a foundation topic|home
start|article|Start Money Basics|Begin with no prior knowledge|foundations
finance101|article|Read next lesson|Learn the money basics|foundations
principles|article|Browse principles|Learn the rules behind decisions|foundations
learn-analysis|article|Initialize Fundamental View|Learn how to analyse a market|foundations
learn-fundamental|article|Submit Answers|Practise fundamental analysis|learn-analysis
learn-technical|article|Submit Answers|Practise technical analysis|learn-analysis
learn-indicators|article|Submit Answers|Learn market indicators|learn-analysis
learn-metrics|article|Submit Answers|Learn company metrics|learn-analysis
learn-equity|article|Submit Answers|Learn what a share is|foundations
equitydetail|article|Ask Arya|Study equity in depth|learn-equity
learn-mf|article|Submit Answers|Learn what a mutual fund is|foundations
mfdetail|article|Ask Arya|Study mutual funds in depth|learn-mf
learn-etf|article|Submit Answers|Learn what an ETF is|foundations
etfdetail|article|Ask Arya|Study ETFs in depth|learn-etf
learn-debt|article|Submit Answers|Learn what debt investing is|foundations
debtdetail|article|Ask Arya|Study the debt market in depth|learn-debt
learn-money-market|article|Submit Answers|Learn the money market|foundations
moneydetail|article|Ask Arya|Study the money market in depth|learn-money-market
learn-commodity|article|Submit Answers|Learn what moves a commodity|foundations
commoditydetail|article|Ask Arya|Study commodities in depth|learn-commodity
learn-forex|article|Submit Answers|Learn currency pairs|foundations
forexdetail|article|Ask Arya|Study forex in depth|learn-forex
learn-crypto|article|Submit Answers|Learn how crypto works|foundations
cryptodetail|article|Ask Arya|Study crypto in depth|learn-crypto
learn-fno|article|Submit Answers|Learn futures and options|foundations
fnodetail|article|Analyse this trade|Study derivatives in depth|learn-fno
learn-insurance|article|Submit Answers|Learn how cover works|foundations
insurance-directory|listing|Compare cover types|Find the kind of cover needed|learn-insurance
insight-emi|article|Move the EMI slider|See how EMI interest is front loaded|home
insight-sip|article|Ask Arya|See the cost of waiting to invest|home
insight-inflation|article|Ask Arya|See how inflation erodes savings|home
insight-rbi|article|Ask Arya|See what an RBI rate change moves|home
insight-debt|article|Ask Arya|See how debt compounds|home
impact|record|Show My Impact|See what a small change is worth|home
impact-detail|report|Ask Arya|Read the detail behind an impact|impact
system-leak|article|Initialize deep scan|Find where money leaks|home
life-wealth|article|Reveal the imbalance|Weigh money against the rest of life|home
fear-roadmap|wizard|Generate repair path|Turn a money fear into steps|roadmap
traditional-roadmap|wizard|Construct roadmap|Build a conservative plan|roadmap
trader-roadmap|wizard|Initialize system|Build a trader's plan|roadmap
roadmap|report|Ask Arya|Read the personal investing roadmap|home
decision|wizard|Run the decision check|Test a money decision before acting|home
diagnostics|listing|Choose a diagnostic|Pick a self assessment|home
financial-being|wizard|Answer and continue|Capture attitudes to money|diagnostics
know-your-finances|wizard|Next Sector|Walk through income, costs and debts|diagnostics
dna|wizard|Start the scan|Find a money personality|diagnostics
money-score|wizard|Get my Money Score|Score money health and see next moves|home
investor-mindset|article|Enter Investor Mode|Learn how strong investors think|home
investor-profile|article|Switch investor profile|Study one investor's method|investor-mindset
track-finances|listing|Import a statement|Choose how to bring in money data|home
import-statement|wizard|Import transactions|Bring a bank statement in safely|track-finances
document-ai|record|Analyze Document|Read figures out of a document|track-finances
tracker|table|Add a transaction|Record income and spending|track-finances
dashboard|dashboard|Add an entry|See the whole position at once|home
clarity|dashboard|Add an entry|Compare income with outflow|dashboard
financial-hub|dashboard|Open a tracker|Reach every tracker and planner|home
financial-report|report|Print the report|Read and share the health report|dashboard
timeline|report|Review score history|See progress over time|dashboard
benchmarking|report|Refresh comparison|Compare with similar people|dashboard
financial-calendar|dashboard|Show upcoming events|See dates that need action|financial-hub
net-worth|dashboard|Import holdings|Total assets minus liabilities|financial-hub
budget-forecast|dashboard|Set a budget|Forecast spending for the month|financial-hub
emergency-fund|dashboard|Plan the build-up|Check months of safety money|financial-hub
debt-optimizer|record|Add a loan|Order debts to repay|financial-hub
home-loan|record|Calculate EMI|Plan a home loan and prepayment|financial-hub
life-goals-planner|record|Generate My Financial Plan|Cost goals and the SIP they need|financial-hub
goal-optimizer|report|View SIP plan|Rank goals and split savings|life-goals-planner
retirement-planner|record|Model my corpus|Size the retirement corpus|financial-hub
sip-stepup|record|Calculate step-up|Project a rising SIP|financial-hub
scenarios|record|Run Scenario|Test what-if changes|financial-hub
windfall|record|Allocate windfall|Split a bonus sensibly|financial-hub
salary-optimizer|record|Optimize CTC|Arrange salary for lower tax|financial-hub
tax|record|Calculate tax|Compare tax under both regimes|financial-hub
itr-summary|report|Compare regimes|Gather figures for filing|tax
tax-harvest|table|Add a position|Find losses and gains to harvest|tax
ca-advisor|record|Invite Advisor|Share a tax dossier with an advisor|tax
credit-score|dashboard|Log my score|Track and improve credit score|financial-hub
insurance-hub|table|Add Policy|List policies and find gaps|financial-hub
life-cover|record|Calculate cover|Size the life cover needed|insurance-hub
epf-tracker|dashboard|Update EPF balance|Project the EPF corpus|financial-hub
ppf-tracker|table|Add an account|Track PPF and small savings|financial-hub
nps-tracker|dashboard|Project pension|Track NPS and tax saved|financial-hub
fd-tracker|table|Add a deposit|Track deposits and maturities|financial-hub
gold-tracker|table|Add gold holding|Track physical, SGB and ETF gold|financial-hub
crypto-tracker|table|Add Holding|Track crypto and its tax|financial-hub
mf-intelligence|table|Search funds|Review SIPs and fund overlap|financial-hub
passive-income|table|Add a stream|Track passive income|financial-hub
subscription-tracker|table|Add subscription|Find recurring charges|financial-hub
real-estate|record|Compare buy and rent|Judge a property decision|financial-hub
couple-finance|record|Generate Invite Code|Plan money with a partner|financial-hub
portfolio|record|Analyse Portfolio|Dissect an existing portfolio|financial-hub
portfolio-rebalancer|record|Set target mix|Bring a portfolio back to target|portfolio
markets|dashboard|Open market intel|Scan today's markets|home
market-intel|listing|Open technical view|Pick an analysis view|markets
market-visualizer|report|Return to intel|Explore one analysis visually|market-intel
news|listing|Refresh headlines|Read market news|markets
stock-platform|dashboard|Pick a stock|Watch a simulated trading floor|markets
quantedge|report|Read alpha view|Read quant signals and risk|markets
options-intelligence|wizard|Choose call or put|Work through an options view|markets
hedgefund|record|Run the decision|Score a trade against metrics|markets
trading-brain|dashboard|Review signal|Review trading signals|markets
trading-coach|chat|Log a trade feeling|Reflect on a trade's emotion|markets
money-ai|chat|Send question|Ask Arya a money question|home
reels|player|Choose an answer|Learn from short money reels|home
mindset-sim|listing|Pick a scenario|Choose a behaviour scenario|simulator-landing
simulator-landing|listing|Open mind coach|Choose a simulator|home
simulator-guide|docs|Open the simulator|Learn the simulator controls|simulator-landing
trading-simulator|player|Place a practice trade|Practise trading without money|simulator-landing
404|system|Go to home|Recover from a broken link|
""".strip().split('\n')
REDIRECT = {'chat':'money-ai','mindset-sim-hub':'simulator-landing','not-money':'mindset-sim','roadmaps':'roadmap','simulator':'trading-simulator','train-mindset':'simulator-landing'}
T = [l.split('|') for l in T]
rows = {(n if n in ('index','login') else n): (a,p,j,h) for n,a,p,j,h in T}

def clean(s): return re.sub(r'\s+', ' ', html.unescape(s).replace('\u2014','-')).strip()
def static(name):
    """Fallback when a page did not load in the browser: read the source."""
    f = pathlib.Path(name+'.html') if name in ('index','login') else pathlib.Path('html/'+name+'.html')
    if not f.exists(): return {}
    s = re.sub(r'<(script|style|nav|aside|footer)\b.*?</\1>', '', f.read_text(errors='ignore'), flags=re.S)
    get = lambda t: [x for x in dict.fromkeys(clean(re.sub(r'<[^>]+>', ' ', m)) for m in re.findall(rf'<(?:{t})\b[^>]*>(.*?)</(?:{t})>', s, re.S)) if 0 < len(x) < 70 and '${' not in x]
    return {'h1': (get('h1') or [''])[0], 'heads': get('h2|h3')[:6], 'actions': get('button')[:5], 'inputs': len(re.findall(r'<(input|select|textarea)\b', s)), 'static': True}
def info_of(n):
    m = pages.get(n+'.html' if n in ('index','login') else 'html/'+n+'.html') or {}
    return m if m and 'fail' not in m else {**m, **static(n)}

# zones per archetype: (name, rank, builder)
H = lambda x, d: ', '.join(clean(v) for v in x) or d
def zones(n, a, primary, m):
    head = ('header', 'SHELL-01 side or top navigation, theme switch')
    heads, acts, ni = m.get('heads', []), [v for v in m.get('actions', []) if not v.startswith('FIN-OS') and v != 'Search'], m.get('inputs', 0)
    title = f"h1 {clean(m.get('h1') or n)}"
    if a == 'article':   body = [('lede', title+', short intro'), ('body', 'Sections: '+H(heads,'text blocks')), ('action', f'[[ {primary} ]]')]
    elif a == 'auth':    body = [('form', title+', [Email: ____], [Password: ____], [[ Sign In ]], [ Create Account ]'), ('brand', H(heads,'brand story'))]
    elif a == 'landing': body = [('hero', f'h1 claim, 1 line support, [[ {primary} ]]'), ('proof', 'What the product does, in sections'), ('footer', 'Privacy, Terms, Download')]
    elif a == 'listing': body = [('intro', title), ('choices', 'Cards: '+H(heads or acts,'one per destination')+f', [[ {primary} ]]')]
    elif a == 'legal':   body = [('text', title+'. '+H(heads,'clauses'))]
    elif a == 'system':  body = [('message', f'h1 Page not found, 1 line, [[ {primary} ]]'), ('links', '_Tools_, _Calculators_')]
    else:
        lead = {'record':f'{ni or "Several"} inputs','wizard':'One step at a time, progress','dashboard':'Key figures first','report':'Summary figures','table':'Summary strip','chat':'Message history','player':'Stage','onboarding':'Choice cards','settings':'Grouped controls','docs':'Contents list','product':'What you get'}.get(a,'Overview')
        body = [('summary', title+'. '+lead), ('main', 'Sections: '+H(heads or acts,'content')), ('action', f'[[ {primary} ]]'+(', secondary: '+H(acts[:2],'') if acts[:2] else ''))]
    z = [head] + body
    main = next((i for i,(_,c) in enumerate(z) if primary and f'[[ {primary}' in c), 1)
    order = [main] + [i for i in range(1, len(z)) if i != main] + [0]
    return [{'id':f'Z{i+1}','name':nm,'rank':order.index(i)+1,'content':c} for i,(nm,c) in enumerate(z)], f'Z{main+1}'

screens, ids = [], {}
names = list(rows) + list(REDIRECT)
for k, n in enumerate(names, 1): ids[n] = f'P-{k:02d}'
for n, (a, primary, job, hub) in rows.items():
    m = info_of(n); z, pz = zones(n, a, primary, m); sid = ids[n]
    s = {'id':sid,'platform':'web','archetype':a,'title':n,'job':job,'h1':clean(m.get('h1') or m.get('title') or n),'viewports':[390,1280],'states':WEB[a][1].split(),'zones':z,'terminal':True}
    if primary: s['primary'], s['primary_zone'] = primary, pz
    notes = []
    if m.get('static'): notes.append(('E','Z2','Read from page source; the page did not finish loading in the browser.'))
    if notes: s['annotations'] = [{'id':f'N-{sid}-{i:02d}','type':t,'zone':zz,'text':x} for i,(t,zz,x) in enumerate(notes,1)]
    screens.append(s)
for n, to in REDIRECT.items():
    screens.append({'id':ids[n],'platform':'web','archetype':'system','title':f'{n} redirects to {to}','job':'Redirect to another page','status':'deprecated','zones':[]})

err = lambda n: f'{ids[n]}:error' if 'error' in WEB[rows[n][0]][1].split() else ids[n]
flows = [('Sign up and take a first action', ['index','login','onboarding','home'], 'login', err('login'), 'wrong password or account exists'),
 ('Import a statement and see the position', ['home','track-finances','import-statement','dashboard'], 'import-statement', err('import-statement'), 'unreadable or unsupported file'),
 ('Score money health and act', ['home','money-score','financial-hub','emergency-fund'], 'money-score', err('money-score'), 'required figures missing'),
 ('Learn a topic in depth', ['home','foundations','learn-equity','equitydetail'], 'learn-equity', ids['foundations'], 'leaves before answering'),
 ('File-ready tax figures', ['financial-hub','tax','itr-summary','ca-advisor'], 'tax', err('tax'), 'income missing or out of range')]
for n,(a,_,job,hub) in rows.items():
    if hub and a not in ('legal','system'):
        flows.append((job, [hub, n], n, err(n), 'page or data fails to load' if 'error' in err(n) else 'returns without acting'))
F = [{'id':f'F-{i:02d}','name':nm,'steps':[ids[x] for x in st],'unhappy':[{'at':ids[at],'to':to,'why':why}]} for i,(nm,st,at,to,why) in enumerate(flows,1)]
# Screens checked against the live page at 360px replace the generated summary (reviewed.json).
R = json.loads((W/'reviewed.json').read_text()) if (W/'reviewed.json').exists() else {}
for s in screens:
    r = R.get(s['id'])
    if not r: continue
    names_ = [z[0] for z in r['zones']]
    main = names_.index(r['main']) if r.get('main') else 0
    order = [main] + [i for i in range(len(names_)) if i != main]
    s['zones'] = [{'id':f'Z{i+1}','name':nm,'rank':order.index(i)+1,'content':c} for i,(nm,c) in enumerate(r['zones'])]
    s['viewports'] = [360, 1280]
    s['states'] = list(dict.fromkeys(s['states'] + r.get('states', [])))
    if r.get('primary'): s['primary'], s['primary_zone'] = r['primary'], f'Z{main+1}'
    else: s.pop('primary_zone', None)
    s['annotations'] = [{'id':f"N-{s['id']}-{i:02d}",'type':'E','zone':f'Z{main+1}','text':t} for i,t in enumerate(r.get('notes', []),1)]
doc = {'project':'FIN-OS','domain':['fintech'],'surfaces':['web'],'screens':screens,'flows':F,
 'waive':[{'archetype':'web:checkout','reason':'FIN-OS takes no payments and moves no money'}]}
(W/'screens.json').write_text(json.dumps(doc, ensure_ascii=False, indent=1))

act = [s for s in screens if s.get('status') != 'deprecated']
nm = {s['id']:s['title'] for s in screens}
(W/'SITEMAP.md').write_text('# Sitemap and screen inventory\n\n| ID | Page | Archetype | Primary action | Reached from |\n| --- | --- | --- | --- | --- |\n' +
 ''.join(f"| {s['id']} | {s['title']} | {s['archetype']} | {s.get('primary','')} | {rows[s['title']][3]} |\n" for s in act) +
 '\n## Redirects (not wireframed)\n\n' + ''.join(f'- {n} → {t}\n' for n,t in REDIRECT.items()))
(W/'FLOWS.md').write_text('# Flows\n\n' + ''.join(f"- **{f['id']} {f['name']}**: {' → '.join(nm[x] for x in f['steps'])}. Unhappy: {f['unhappy'][0]['why']}.\n" for f in F))
st = 'default loading empty no_results partial error validation submitting success denied unavailable'.split()
(W/'STATE_MATRIX.md').write_text('# Required states per screen\n\nThese are required by the archetype. Whether the live page already has each one is NOT VERIFIED.\n\n| Page | ' + ' | '.join(st) + ' |\n|' + ' --- |'*(len(st)+1) + '\n' +
 ''.join(f"| {s['title']} | " + ' | '.join('x' if x in s['states'] else '' for x in st) + ' |\n' for s in act))
print(len(act), 'active,', len(screens)-len(act), 'redirects,', len(F), 'flows; from source:', sum(1 for s in act for n in s.get('annotations',[]) if n['type']=='E'))
missing = sorted({p.split('/')[-1][:-5] for p in pages} - set(rows) - set(REDIRECT)); print('pages not in table:', missing)
