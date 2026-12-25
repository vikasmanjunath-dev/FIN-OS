// Profile, goal and category text is user input; no render function may turn it into markup.
const test = require('node:test');
const assert = require('node:assert');
const vm = require('node:vm');
const src = require('node:fs').readFileSync(process.env.PERSONA_SRC || `${__dirname}/../js/finos-personalization.js`, 'utf8');

const BAD = '<img/src=x/onerror=alert(1)>';

function load(context, store = {}) {
  const el = () => ({ innerHTML: '', style: {}, dataset: {}, classList: { add() {} }, appendChild() {}, prepend() {},
    matches: () => false, insertAdjacentElement() {}, querySelector: () => null, querySelectorAll: () => [] });
  const nodes = {};
  const listeners = new Set();
  const window = { FINOS_USER_CONTEXT: context, addEventListener: (n, f) => listeners.add(f), removeEventListener: (n, f) => listeners.delete(f), location: { pathname: '/' } };
  vm.runInNewContext(src, {
    window, console: { debug() {}, warn() {}, log() {}, error() {} }, setTimeout() {}, clearTimeout() {}, setInterval() {}, CustomEvent: class {},
    localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } },
    document: { querySelector: (s) => (nodes[s] ||= el()), querySelectorAll: () => [], getElementById: () => null,
      createElement: el, addEventListener() {}, readyState: 'complete', head: el(), body: el() },
  });
  return { persona: window.FinosPersona, el, nodes, listeners };
}

const hostile = {
  identity: { name: BAD, financial_dna: BAD, life_stage: BAD, city: BAD },
  profile: { health_score: BAD, savings_rate: BAD, net_worth: BAD },
  financial: { goals: [{ name: BAD, progress: 5, target: 1000 }] },
  budget_tracker: { income_monthly: 1000, top_categories: [{ cat: BAD, amt: 900 }] },
};

for (const fn of ['renderWelcomeCard', 'renderNudges', 'renderAdaptiveInsights']) {
  test(`${fn} never emits user text as markup`, () => {
    const { persona, el } = load(hostile);
    const box = el();
    persona[fn](box);
    assert.ok(box.innerHTML.length > 0, 'rendered something');
    assert.ok(!/<img/i.test(box.innerHTML), box.innerHTML.match(/.{0,60}<img.{0,40}/i)?.[0]);
  });
}

test('greeting and status strip stay inert', () => {
  const { persona, el, nodes } = load(hostile);
  const h1 = el();
  const sub = el();
  persona.injectGreeting({ nameEl: h1, subEl: sub });
  persona.injectStatusStrip('.header');
  for (const node of [h1, sub, ...Object.values(nodes)]) assert.ok(!/<img/i.test(node.innerHTML));
});

test('hostile text is shown, escaped, not dropped', () => {
  const { persona, el } = load(hostile);
  const box = el();
  persona.renderWelcomeCard(box);
  assert.ok(box.innerHTML.includes('&lt;img'));
});

test('missing and corrupt data render without throwing', () => {
  for (const [context, store] of [[undefined, {}], [{ financial: { goals: [null] } }, {}],
    [{ financial: { goals: 'none' }, budget_tracker: { top_categories: [null], income_monthly: 50000 } }, {}],
    [undefined, { finos_learned_modules: '"x"', FINOS_CORE_DNA: '{', finos_health_score: 'abc' }]]) {
    const { persona, el } = load(context, store);
    for (const fn of ['renderWelcomeCard', 'renderNudges', 'renderAdaptiveInsights']) persona[fn](el());
    persona.buildRichBriefPrompt();
  }
});

test('category nudge renders the category name escaped', () => {
  const { persona, el } = load(hostile);
  const box = el();
  persona.renderNudges(box);
  assert.ok(box.innerHTML.includes('&lt;img/src=x/onerror=alert(1)&gt; eating 90%'));
});

test('re-rendering a container keeps one context listener', () => {
  const { persona, el, listeners } = load(hostile);
  const box = el();
  const before = listeners.size;
  for (let i = 0; i < 3; i++) persona.renderNudges(box);
  assert.strictEqual(listeners.size, before + 1);
});

test('a category without a name is skipped, not printed as undefined', () => {
  const { persona, el } = load({ budget_tracker: { income_monthly: 1000, top_categories: [{ amt: 900 }] } });
  const box = el();
  persona.renderNudges(box);
  assert.ok(!box.innerHTML.includes('undefined'));
});

test('quotes and ampersands are escaped', () => {
  const { persona, el } = load({ identity: { name: 'x', city: `A&B "q" 'z'` } });
  const box = el();
  persona.renderWelcomeCard(box);
  assert.ok(box.innerHTML.includes('A&amp;B &quot;q&quot; &#39;z&#39;'));
});

test('card text follows the theme instead of fixed white', () => {
  const { persona, el } = load(hostile);
  for (const fn of ['renderWelcomeCard', 'renderNudges', 'renderAdaptiveInsights']) {
    const box = el();
    persona[fn](box);
    assert.ok(!/[^-]color:(#fff|rgba\(255,255,255)/.test(box.innerHTML), fn);
  }
});
