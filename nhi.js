'use strict';

// 2026 (ROC 115) Taiwan NHI parameters & insured amount tiers (58 levels).
const NHI_YEAR = 2026;
const NHI_ROC_YEAR = 115;
const NHI_RATE = 0.0517;
const MAX_PAID_DEPENDENTS = 3;
const CATEGORY6_MONTHLY = 826;

const NHI_TIERS = Object.freeze([
  29500, 30300, 31800, 33300, 34800, 36300, 38200, 40100, 42000, 43900,
  45800, 48200, 50600, 53000, 55400, 57800, 60800, 63800, 66800, 69800,
  72800, 76500, 80200, 83900, 87600, 92100, 96600, 101100, 105600, 110100,
  115500, 120900, 126300, 131700, 137100, 142500, 147900, 150000, 156400, 162800,
  169200, 175600, 182000, 189500, 197000, 204500, 212000, 219500, 228200, 236900,
  245600, 254300, 263000, 273000, 283000, 293000, 303000, 313000
]);

const EARNER_STATUSES = Object.freeze({
  employed: { ratio: 0.3, pct: 30 },
  union: { ratio: 0.6, pct: 60 },
  employer: { ratio: 1.0, pct: 100 }
});

function ratioForStatus(status) {
  return EARNER_STATUSES[status]?.ratio ?? 0.3;
}

function tierForSalary(salary) {
  const num = Number(salary);
  if (!Number.isFinite(num) || num <= NHI_TIERS[0]) {
    return { index: 0, level: 1, amount: NHI_TIERS[0] };
  }
  for (let i = 0; i < NHI_TIERS.length; i++) {
    if (NHI_TIERS[i] >= num) {
      return { index: i, level: i + 1, amount: NHI_TIERS[i] };
    }
  }
  const last = NHI_TIERS.length - 1;
  return { index: last, level: last + 1, amount: NHI_TIERS[last] };
}

function tierIndexForAmount(amount) {
  const num = Number(amount);
  const exact = NHI_TIERS.indexOf(num);
  if (exact !== -1) return exact;
  return tierForSalary(num).index;
}

// Per NHI Act Art. 27 & NHIA calculation rules, each person's monthly premium is rounded to integer NTD first.
function unitPremium(tierAmount, statusOrRatio) {
  const ratio = typeof statusOrRatio === 'number' ? statusOrRatio : ratioForStatus(statusOrRatio);
  return Math.round(tierAmount * NHI_RATE * ratio);
}

function earnerMonthlyTotal(unitCost, dependentCount) {
  const paid = Math.min(MAX_PAID_DEPENDENTS, Math.max(0, dependentCount));
  return unitCost * (1 + paid);
}

function summarizePlan(earners, dependents, assignment) {
  const groups = earners.map((e, idx) => ({
    earnerId: e.id,
    earnerIndex: idx,
    unitCost: unitPremium(NHI_TIERS[e.tierIndex], e.status),
    dependentIds: [],
    paidDependents: 0,
    freeDependents: 0,
    subtotal: 0
  }));
  const idxById = new Map(earners.map((e, i) => [e.id, i]));
  for (let dIdx = 0; dIdx < dependents.length; dIdx++) {
    const dep = dependents[dIdx];
    const targetId = assignment[dIdx];
    const eIdx = idxById.get(targetId);
    if (eIdx !== undefined) groups[eIdx].dependentIds.push(dep.id);
  }
  let total = 0;
  let totalFree = 0;
  for (const g of groups) {
    const count = g.dependentIds.length;
    g.paidDependents = Math.min(MAX_PAID_DEPENDENTS, count);
    g.freeDependents = Math.max(0, count - MAX_PAID_DEPENDENTS);
    g.subtotal = g.unitCost * (1 + g.paidDependents);
    total += g.subtotal;
    totalFree += g.freeDependents;
  }
  return {
    assignment: assignment.slice(),
    perEarner: groups,
    total,
    annualTotal: total * 12,
    freeCount: totalFree
  };
}

// Exact DP over saturated dependent counts (0..3) per earner (max 4 earners => 256 states per step).
// Guarantees global optimum even when 3-dependent cap interacts with asymmetric eligibility masks.
function optimizeAttachment(earners, dependents) {
  if (!Array.isArray(earners) || earners.length === 0) {
    throw Error('At least one earner is required.');
  }
  const E = earners.length;
  if (E > 4) throw Error('Supports up to 4 earners.');
  const D = dependents.length;
  const idxById = new Map(earners.map((e, i) => [e.id, i]));
  const unitCosts = earners.map(e => unitPremium(NHI_TIERS[e.tierIndex], e.status));
  const baseSelfCost = unitCosts.reduce((sum, c) => sum + c, 0);

  const depEligibleIdx = dependents.map(dep => {
    const list = [];
    for (const eid of dep.eligibleIds || []) {
      const idx = idxById.get(eid);
      if (idx !== undefined && !list.includes(idx)) list.push(idx);
    }
    if (list.length === 0) list.push(0);
    return list;
  });

  const currentIdx = dependents.map((dep, i) => {
    const idx = idxById.get(dep.currentId);
    if (idx !== undefined && depEligibleIdx[i].includes(idx)) return idx;
    return depEligibleIdx[i][0];
  });
  const currentAssignment = currentIdx.map(i => earners[i].id);

  if (D === 0) {
    const plan = summarizePlan(earners, dependents, []);
    return {
      optimal: plan,
      current: plan,
      worst: plan,
      monthlySavings: 0,
      annualSavings: 0,
      savingsVsWorst: 0,
      alreadyOptimal: true,
      hasHighUnitOverCat6: false
    };
  }

  const STATE_COUNT = 1 << (2 * E); // 4^E (up to 256)
  const INF = 1e15;

  function solveExtreme(minimize) {
    let dpCost = new Float64Array(STATE_COUNT).fill(INF);
    let dpMoves = new Int32Array(STATE_COUNT).fill(INF);
    let dpTie = new Float64Array(STATE_COUNT).fill(INF);
    const parentState = Array.from({ length: D }, () => new Int16Array(STATE_COUNT).fill(-1));
    const parentChoice = Array.from({ length: D }, () => new Int8Array(STATE_COUNT).fill(-1));

    dpCost[0] = baseSelfCost;
    dpMoves[0] = 0;
    dpTie[0] = 0;

    for (let d = 0; d < D; d++) {
      const nextCost = new Float64Array(STATE_COUNT).fill(INF);
      const nextMoves = new Int32Array(STATE_COUNT).fill(INF);
      const nextTie = new Float64Array(STATE_COUNT).fill(INF);
      const choices = depEligibleIdx[d];
      const cur = currentIdx[d];

      for (let state = 0; state < STATE_COUNT; state++) {
        const curCost = dpCost[state];
        if (curCost >= INF) continue;
        const curMoves = dpMoves[state];
        const curTie = dpTie[state];

        for (let c = 0; c < choices.length; c++) {
          const eIdx = choices[c];
          const shift = 2 * eIdx;
          const sat = (state >> shift) & 3;
          const marginal = sat < MAX_PAID_DEPENDENTS ? unitCosts[eIdx] : 0;
          const newSat = sat < MAX_PAID_DEPENDENTS ? sat + 1 : sat;
          const newState = (state & ~(3 << shift)) | (newSat << shift);

          const candCost = curCost + marginal;
          const candMoves = curMoves + (eIdx === cur ? 0 : 1);
          const candTie = curTie + unitCosts[eIdx] * 10 + eIdx;

          const existingCost = nextCost[newState];
          let better = false;
          if (existingCost >= INF) {
            better = true;
          } else if (minimize) {
            better = candCost < existingCost ||
              (candCost === existingCost && (candMoves < nextMoves[newState] ||
                (candMoves === nextMoves[newState] && candTie < nextTie[newState])));
          } else {
            better = candCost > existingCost ||
              (candCost === existingCost && candTie > nextTie[newState]);
          }

          if (better) {
            nextCost[newState] = candCost;
            nextMoves[newState] = candMoves;
            nextTie[newState] = candTie;
            parentState[d][newState] = state;
            parentChoice[d][newState] = eIdx;
          }
        }
      }

      dpCost = nextCost;
      dpMoves = nextMoves;
      dpTie = nextTie;
    }

    let bestState = -1;
    for (let state = 0; state < STATE_COUNT; state++) {
      if (dpCost[state] >= INF) continue;
      if (bestState === -1) {
        bestState = state;
        continue;
      }
      if (minimize) {
        if (dpCost[state] < dpCost[bestState] ||
          (dpCost[state] === dpCost[bestState] && (dpMoves[state] < dpMoves[bestState] ||
            (dpMoves[state] === dpMoves[bestState] && dpTie[state] < dpTie[bestState])))) {
          bestState = state;
        }
      } else if (dpCost[state] > dpCost[bestState]) {
        bestState = state;
      }
    }

    const chosenIdx = new Array(D);
    let cursor = bestState;
    for (let d = D - 1; d >= 0; d--) {
      chosenIdx[d] = parentChoice[d][cursor];
      cursor = parentState[d][cursor];
    }
    return chosenIdx.map(i => earners[i].id);
  }

  const optimalAssignment = solveExtreme(true);
  const worstAssignment = solveExtreme(false);

  const optimal = summarizePlan(earners, dependents, optimalAssignment);
  const current = summarizePlan(earners, dependents, currentAssignment);
  const worst = summarizePlan(earners, dependents, worstAssignment);

  const monthlySavings = Math.max(0, current.total - optimal.total);
  const savingsVsWorst = Math.max(0, worst.total - optimal.total);
  const hasHighUnitOverCat6 = optimal.perEarner.some(
    g => g.dependentIds.length > 0 && g.unitCost > CATEGORY6_MONTHLY
  );

  return {
    optimal,
    current,
    worst,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    savingsVsWorst,
    alreadyOptimal: monthlySavings === 0,
    hasHighUnitOverCat6
  };
}

// Anonymous hash encoding: #e=30:60800,30:38200&d=01:0:c,01:0:c,0:0:p
function encodeShareHash(earners, dependents) {
  const idxById = new Map(earners.map((e, i) => [e.id, i]));
  const ePart = earners.map(e => {
    const pct = EARNER_STATUSES[e.status]?.pct ?? 30;
    const tier = NHI_TIERS[e.tierIndex] ?? NHI_TIERS[0];
    return pct + ':' + tier;
  }).join(',');
  const dPart = dependents.map(d => {
    const mask = (d.eligibleIds || [])
      .map(id => idxById.get(id))
      .filter(i => i !== undefined)
      .sort((a, b) => a - b)
      .join('');
    const cur = idxById.get(d.currentId);
    const kind = /^[cpso]$/.test(d.kind) ? d.kind : 'o';
    return (mask || '0') + ':' + (cur !== undefined ? cur : 0) + ':' + kind;
  }).join(',');
  return '#e=' + ePart + (dPart ? '&d=' + dPart : '');
}

function decodeShareHash(hashStr) {
  if (!hashStr || typeof hashStr !== 'string') return null;
  const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
  if (!raw || (!raw.includes('e=') && !raw.includes('d='))) return null;
  const params = new URLSearchParams(raw);
  const eRaw = params.get('e');
  if (!eRaw) return null;

  const eTokens = eRaw.split(',').slice(0, 4);
  if (!eTokens.length) return null;
  const pctMap = { '30': 'employed', '60': 'union', '100': 'employer' };
  const earners = [];
  for (let i = 0; i < eTokens.length; i++) {
    const [pctStr, tierStr] = eTokens[i].split(':');
    const status = pctMap[pctStr];
    const tierNum = Number(tierStr);
    if (!status || !Number.isFinite(tierNum)) return null;
    earners.push({
      id: 'e' + (i + 1),
      kind: i === 0 ? 'self' : i === 1 ? 'spouse' : 'family',
      customLabel: '',
      status,
      tierIndex: tierIndexForAmount(tierNum)
    });
  }

  const dRaw = params.get('d');
  const dependents = [];
  if (dRaw) {
    const dTokens = dRaw.split(',').slice(0, 10);
    for (let i = 0; i < dTokens.length; i++) {
      const [maskStr, curStr, kindStr] = dTokens[i].split(':');
      const eligibleIds = [];
      for (const ch of String(maskStr || '')) {
        const idx = Number(ch);
        if (Number.isInteger(idx) && idx >= 0 && idx < earners.length) {
          const id = earners[idx].id;
          if (!eligibleIds.includes(id)) eligibleIds.push(id);
        }
      }
      if (!eligibleIds.length) eligibleIds.push(earners[0].id);
      const curIdx = Number(curStr);
      const curId = Number.isInteger(curIdx) && curIdx >= 0 && curIdx < earners.length &&
        eligibleIds.includes(earners[curIdx].id)
        ? earners[curIdx].id
        : eligibleIds[0];
      const kind = /^[cpso]$/.test(kindStr || '') ? kindStr : 'o';
      dependents.push({
        id: 'd' + (i + 1),
        kind,
        customLabel: '',
        eligibleIds,
        currentId: curId
      });
    }
  }
  return { earners, dependents };
}

if (typeof module !== 'undefined') {
  module.exports = {
    NHI_YEAR,
    NHI_ROC_YEAR,
    NHI_RATE,
    MAX_PAID_DEPENDENTS,
    CATEGORY6_MONTHLY,
    NHI_TIERS,
    EARNER_STATUSES,
    ratioForStatus,
    tierForSalary,
    tierIndexForAmount,
    unitPremium,
    earnerMonthlyTotal,
    summarizePlan,
    optimizeAttachment,
    encodeShareHash,
    decodeShareHash
  };
}
