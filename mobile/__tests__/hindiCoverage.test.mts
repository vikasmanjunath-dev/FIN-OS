// Literal screen text with no Hindi entry may only go down. Lower BASELINE when you translate; never raise it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { setLang, translate } from '@/lib/i18n';

const BASELINE = 590;
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true })
  .flatMap(e => e.isDirectory() ? files(`${dir}/${e.name}`) : e.name.endsWith('.tsx') && !e.name.startsWith('reels') ? [`${dir}/${e.name}`] : [])
  .filter(f => !f.includes('/reels/'));

test('untranslated screen text does not grow', async () => {
  await setLang('hi').catch(() => {});
  const missing = new Set<string>();
  for (const f of [...files('app'), ...files('components')]) {
    const s = readFileSync(f, 'utf8');
    const add = (raw: string) => { const t = raw.trim(); if (/[A-Za-z]{3}/.test(t) && !/[{}<>=]|^[a-z][A-Za-z-]*$|^#|\//.test(t) && translate(t) === t) missing.add(`${f}|${t}`); };
    for (const m of s.matchAll(/>([^<>{}\n]{3,})</g)) add(m[1]);
    for (const m of s.matchAll(/(?:label|title|sub|text|placeholder|accessibilityLabel|accessibilityHint)(?:=|:\s*)"([^"]+)"/g)) add(m[1]);
    for (const m of s.matchAll(/(?:label|title|sub|text|desc|name|blurb):\s*'((?:\\'|[^'])+)'/g)) add(m[1].replace(/\\'/g, "'"));
  }
  if (process.env.HINDI_COUNT) console.log(`untranslated=${missing.size}`);
  assert.ok(missing.size <= BASELINE, `${missing.size} untranslated strings, baseline ${BASELINE}. New: translate them in lib/i18nHi.ts`);
});
