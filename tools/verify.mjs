import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v004');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="zh-TW"[^>]*\bdata-region="TW"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msMonthlyGeneralVal"/);
  assert.match(html, /id="msSuppVal"/);
  assert.match(html, /id="msAnnualCombinedVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Bilingual zh-TW + en dictionary completeness (including update & recovery keys)', () => {
  const zhKeys = Object.keys(messages['zh-TW']).sort();
  const enKeys = Object.keys(messages.en).sort();
  assert.deepStrictEqual(enKeys, zhKeys);
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel', 'errInvalidInput']) {
    assert.ok(messages['zh-TW'][k] && messages.en[k], `missing key ${k}`);
  }
});

test('All 34 independent-hand-calculation Oracles match BOTH computeTwNhiFamily AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computeTwNhiFamily(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
      if (typeof exp === 'number') {
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects out-of-window/malformed dates and invalid inputs in BOTH engines', () => {
  const engine = createCalculatorEngine(descriptor);
  const base = calc.createDefaultRuntimeState();

  assert.equal(calc.computeTwNhiFamily(base, { evaluationDate: '2025-12-31' }).ok, false);
  assert.equal(calc.computeTwNhiFamily(base, { evaluationDate: '2027-01-01' }).ok, false);
  assert.equal(engine.evaluate(base, { evaluationDate: '2025-12-31' }).actionsAllowed, false);
  assert.equal(engine.evaluate(base, { evaluationDate: '2027-01-01' }).actionsAllowed, false);
  for (const badDate of ['2026-02-30', '2026-04-31', 'not-a-date', '', 20260701]) {
    const r = calc.computeTwNhiFamily(base, { evaluationDate: badDate });
    assert.equal(r.ok, false, `calc.js should reject evaluationDate=${badDate}`);
    const nr = engine.evaluate(base, { evaluationDate: badDate });
    assert.equal(nr.actionsAllowed, false, `engine.mjs should reject evaluationDate=${badDate}`);
  }

  for (const badSalary of ['', '29499', '313001', '45,800', '45800.5', '-1']) {
    assert.equal(calc.computeTwNhiFamily({ ...base, insuredSalaryTierTwd: badSalary }).ok, false);
    assert.equal(engine.evaluate({ ...base, insuredSalaryTierTwd: badSalary }, { evaluationDate: '2026-06-01' }).actionsAllowed, false);
  }
  for (const badStatus of ['', 'cat6', 'retired']) {
    assert.equal(calc.computeTwNhiFamily({ ...base, insuredStatus: badStatus }).ok, false);
  }
  for (const badDep of ['', '-1', '11', '1.5', '1,0']) {
    assert.equal(calc.computeTwNhiFamily({ ...base, dependentsCount: badDep }).ok, false);
  }
  for (const badType of ['', 'dividend', 'salary']) {
    assert.equal(calc.computeTwNhiFamily({ ...base, suppIncomeType: badType }).ok, false);
  }
  for (const badSupp of ['', '-1', '50000001', '100,000', '100000.5']) {
    assert.equal(calc.computeTwNhiFamily({ ...base, supplementaryIncomeTwd: badSupp }).ok, false);
  }

  assert.equal(calc.evaluateRuntimeWithDrafts(base, { insuredSalaryTierTwd: 'abc' }).ok, false);
});

test('Locked calc-shell.js guards: pre-write isValidV2 blocks invalid state & clearAllAppStorage detects removal failure', () => {
  const mem = new Map();
  let failRemove = false;
  globalThis.localStorage = {
    getItem: k => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => { mem.set(k, String(v)); },
    removeItem: k => { if (failRemove) throw new Error('blocked'); mem.delete(k); }
  };
  const schema = {
    isValidV2: raw => calc.isValidStateV2(raw),
    runtimeToV2: rt => ({ ...rt }),
    v2ToRuntime: v2 => ({ ...v2 })
  };
  const adapter = shell.createStorageAdapter(calc.STORAGE_KEYS, schema);
  adapter.bootFromStorage();
  const base = calc.createDefaultRuntimeState();
  assert.equal(adapter.writeStateV2(base, true), true);
  const savedBefore = mem.get(calc.STORAGE_KEYS.stateV2);
  assert.equal(adapter.writeStateV2({ ...base, insuredSalaryTierTwd: '100' }, false), false);
  assert.equal(mem.get(calc.STORAGE_KEYS.stateV2), savedBefore);
  failRemove = true;
  assert.equal(adapter.clearAllAppStorage(), false);
  assert.equal(adapter.getState().clearFailedError, true);
  failRemove = false;
  assert.equal(adapter.clearAllAppStorage(), true);
  assert.equal(adapter.getState().clearFailedError, false);
  delete globalThis.localStorage;
});

test('Privacy-clean share URL & Service Worker hardening invariants', () => {
  const httpsUrl = shell.getCleanShareUrl('tw-nhi-family', { protocol: 'https:', origin: 'https://peterkuo.github.io', pathname: '/tw-nhi-family/' });
  assert.equal(httpsUrl, 'https://peterkuo.github.io/tw-nhi-family/');
  assert.ok(!httpsUrl.includes('#') && !httpsUrl.includes('?'));
  const dirNames = JSON.parse(read('tools/directory-names.json'));
  assert.equal(Object.keys(dirNames).length, 18);
  const sw = read('sw.js');
  assert.match(sw, /CACHE_PREFIX\s*=\s*'tw-nhi-family-'/);
  assert.match(sw, /'get-release'/);
});
