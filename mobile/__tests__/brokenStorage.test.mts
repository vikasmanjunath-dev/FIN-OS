// Every no-argument loader must survive broken saved values: invalid JSON, the wrong type, null list entries.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import AsyncStorage from '@react-native-async-storage/async-storage';

const lib = new URL('../lib/', import.meta.url);
const modules = readdirSync(lib).filter(f => f.endsWith('.ts') && readFileSync(new URL(f, lib), 'utf8').includes('async-storage'));

const BROKEN = ['{oops', '12', '"text"', 'null', '[null]', '[1,"a"]', '{"a":null}', '{"goals":[null],"items":null}'];

test('loaders survive broken saved values', async (t) => {
  const s = AsyncStorage as any;
  const real = { getItem: s.getItem, multiGet: s.multiGet };
  const failures: string[] = [];
  let ran = 0, skipped = 0;
  for (const file of modules) {
    let mod: any;
    try { mod = await import(`@/lib/${file.slice(0, -3)}`); } catch { skipped++; continue; }
    for (const [name, fn] of Object.entries(mod)) {
      if (!/^(load|read|get)[A-Z]/.test(name) || typeof fn !== 'function' || (fn as Function).length > 0) continue;
      ran++;
      for (const bad of BROKEN) {
        s.getItem = async () => bad;
        s.multiGet = async (keys: string[]) => keys.map(k => [k, bad]);
        try { await (fn as () => unknown)(); }
        catch (e: any) { failures.push(`${file}:${name} with ${bad} → ${String(e?.message).slice(0, 80)}`); break; }
        finally { Object.assign(s, real); }
      }
    }
  }
  t.diagnostic(`loaders run: ${ran}, modules not importable here: ${skipped} of ${modules.length}`);
  assert.ok(ran > 20, `only ${ran} loaders ran`);
  assert.deepEqual(failures, []);
});
