/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.twNhiFamilyCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('tw-nhi-family: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "tw-nhia-family-supp-2026",
    region: "TW",
    taxYear: "2026",
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-15",
    authority: "衛生福利部中央健康保險署（NHIA）— 2026（民國 115 年）全民健康保險一般保費 5.17%（受僱 30%／工會 60%／雇主 100%、投保級距 29,500–313,000、眷屬計費上限 3 口）與二代健保補充保費 2.11%（股利利息租金 20,000 起扣、兼職薪資 29,500 起扣、獎金逾投保薪資 4 倍、單次上限 1,000 萬元）",
    officialUrl: "https://www.nhi.gov.tw/ch/np-2548-1.html",
    currency: "TWD",
    timeZone: "Asia/Taipei"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'tw-nhi-family-state-v2',
    mirrorV2: 'tw-nhi-family-mirror-v2',
    optIn: 'tw-nhi-family-optin-v2',
    optInGen: 'tw-nhi-family-optingen-v2',
    lang: 'tw-nhi-family-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "insuredSalaryTierTwd": "45800",
  "insuredStatus": "employee",
  "dependentsCount": "0",
  "suppIncomeType": "general_20k",
  "supplementaryIncomeTwd": "0"
});

  const PRESETS = Object.freeze({
  "tier1Min": {
    "insuredSalaryTierTwd": "29500",
    "insuredStatus": "employee",
    "dependentsCount": "0",
    "suppIncomeType": "general_20k",
    "supplementaryIncomeTwd": "0"
  },
  "familyCap5": {
    "insuredSalaryTierTwd": "45800",
    "insuredStatus": "employee",
    "dependentsCount": "5",
    "suppIncomeType": "general_20k",
    "supplementaryIncomeTwd": "0"
  },
  "dividend100k": {
    "insuredSalaryTierTwd": "45800",
    "insuredStatus": "employee",
    "dependentsCount": "1",
    "suppIncomeType": "general_20k",
    "supplementaryIncomeTwd": "100000"
  },
  "bonus4x": {
    "insuredSalaryTierTwd": "45800",
    "insuredStatus": "employee",
    "dependentsCount": "0",
    "suppIncomeType": "bonus_4x",
    "supplementaryIncomeTwd": "283200"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeTwNhiFamily: evaluate,
    evaluateRuntimeWithDrafts
  });
});
