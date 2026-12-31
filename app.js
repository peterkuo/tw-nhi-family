'use strict';

const el = id => document.getElementById(id);
const langStorageKey = 'tw-nhi-family.language';
const stateStorageKey = 'tw-nhi-family.state';
const SCHEMA_VERSION = 1;

const languageSelect = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const toastUndo = el('toastUndo');

let toastTimer = 0;
let undoCallback = null;

function hideToast() {
  clearTimeout(toastTimer);
  undoCallback = null;
  if (toastUndo) toastUndo.hidden = true;
  if (!toast) return;
  toast.classList.remove('show', 'has-action');
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

function showToast(message, durationMs = 2000, onUndo = null, undoLabel = '') {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  undoCallback = typeof onUndo === 'function' ? onUndo : null;
  if (toastUndo) {
    toastUndo.hidden = !undoCallback;
    if (undoCallback) toastUndo.textContent = undoLabel || currentDict().undoBtn;
  }
  toast.classList.toggle('has-action', Boolean(undoCallback));
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, durationMs);
}

if (toastUndo) {
  toastUndo.onclick = () => {
    const fn = undoCallback;
    hideToast();
    if (fn) fn();
  };
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}
el('version').textContent = RELEASE;
languageSelect.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) {
  languageSelect.add(new Option(text.name, code));
}

function activeLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function currentDict() {
  return messages[activeLang()] || messages.en;
}

function fmt(tpl, vars = {}) {
  let out = String(tpl ?? '');
  for (const [k, v] of Object.entries(vars)) {
    out = out.replaceAll('{' + k + '}', String(v));
  }
  return out;
}

function fmtNtd(amount) {
  const n = Math.round(Number(amount) || 0);
  return 'NT$' + n.toLocaleString('en-US');
}

function defaultEarnerLabel(earner, index, t) {
  if (earner.customLabel && earner.customLabel.trim()) return earner.customLabel.trim();
  if (earner.kind === 'self' || index === 0) return t.earnerDefaultSelf;
  if (earner.kind === 'spouse' || index === 1) return t.earnerDefaultSpouse;
  return fmt(t.earnerDefaultFamily, { n: index + 1 });
}

function depKindLabel(kind, t) {
  if (kind === 'c') return t.depKindChild;
  if (kind === 'p') return t.depKindParent;
  if (kind === 's') return t.depKindSpouse;
  return t.depKindOther;
}

function defaultDependentLabel(dep, list, t) {
  if (dep.customLabel && dep.customLabel.trim()) return dep.customLabel.trim();
  const sameKind = list.filter(d => !d.customLabel?.trim() && d.kind === dep.kind);
  const base = depKindLabel(dep.kind, t);
  if (sameKind.length <= 1) return base;
  const ord = sameKind.indexOf(dep) + 1;
  return base + ' ' + ord;
}

function makePreset(presetId) {
  if (presetId === 'cap4') {
    return {
      schemaVersion: SCHEMA_VERSION,
      nextEarnerNum: 3,
      nextDepNum: 5,
      earners: [
        { id: 'e1', kind: 'self', customLabel: '', status: 'employed', tierIndex: tierIndexForAmount(38200) },
        { id: 'e2', kind: 'spouse', customLabel: '', status: 'employed', tierIndex: tierIndexForAmount(45800) }
      ],
      dependents: [
        { id: 'd1', kind: 'c', customLabel: '', eligibleIds: ['e1', 'e2'], currentId: 'e1' },
        { id: 'd2', kind: 'c', customLabel: '', eligibleIds: ['e1', 'e2'], currentId: 'e1' },
        { id: 'd3', kind: 'p', customLabel: '', eligibleIds: ['e2'], currentId: 'e2' },
        { id: 'd4', kind: 'p', customLabel: '', eligibleIds: ['e2'], currentId: 'e2' }
      ]
    };
  }
  if (presetId === 'unionParents') {
    return {
      schemaVersion: SCHEMA_VERSION,
      nextEarnerNum: 3,
      nextDepNum: 4,
      earners: [
        { id: 'e1', kind: 'self', customLabel: '', status: 'union', tierIndex: tierIndexForAmount(30300) },
        { id: 'e2', kind: 'spouse', customLabel: '', status: 'employed', tierIndex: tierIndexForAmount(50600) }
      ],
      dependents: [
        { id: 'd1', kind: 'c', customLabel: '', eligibleIds: ['e1', 'e2'], currentId: 'e1' },
        { id: 'd2', kind: 'c', customLabel: '', eligibleIds: ['e1', 'e2'], currentId: 'e1' },
        { id: 'd3', kind: 'p', customLabel: '', eligibleIds: ['e1'], currentId: 'e1' }
      ]
    };
  }
  // Default: dual2
  return {
    schemaVersion: SCHEMA_VERSION,
    nextEarnerNum: 3,
    nextDepNum: 3,
    earners: [
      { id: 'e1', kind: 'self', customLabel: '', status: 'employed', tierIndex: tierIndexForAmount(60800) },
      { id: 'e2', kind: 'spouse', customLabel: '', status: 'employed', tierIndex: tierIndexForAmount(38200) }
    ],
    dependents: [
      { id: 'd1', kind: 'c', customLabel: '', eligibleIds: ['e1', 'e2'], currentId: 'e1' },
      { id: 'd2', kind: 'c', customLabel: '', eligibleIds: ['e1', 'e2'], currentId: 'e1' }
    ]
  };
}

function sanitizeState(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.earners) || !raw.earners.length) {
    return null;
  }
  const earners = [];
  const seenE = new Set();
  for (let i = 0; i < Math.min(4, raw.earners.length); i++) {
    const e = raw.earners[i];
    if (!e || typeof e !== 'object') continue;
    const id = typeof e.id === 'string' && /^e\d+$/.test(e.id) && !seenE.has(e.id) ? e.id : 'e' + (i + 1);
    seenE.add(id);
    const status = Object.hasOwn(EARNER_STATUSES, e.status) ? e.status : 'employed';
    const tierIndex = Number.isInteger(e.tierIndex) && e.tierIndex >= 0 && e.tierIndex < NHI_TIERS.length
      ? e.tierIndex : 0;
    earners.push({
      id,
      kind: ['self', 'spouse', 'family'].includes(e.kind) ? e.kind : (i === 0 ? 'self' : i === 1 ? 'spouse' : 'family'),
      customLabel: typeof e.customLabel === 'string' ? e.customLabel.slice(0, 24) : '',
      status,
      tierIndex
    });
  }
  if (!earners.length) return null;
  const earnerIds = new Set(earners.map(e => e.id));

  const dependents = [];
  const seenD = new Set();
  const rawDeps = Array.isArray(raw.dependents) ? raw.dependents : [];
  for (let i = 0; i < Math.min(10, rawDeps.length); i++) {
    const d = rawDeps[i];
    if (!d || typeof d !== 'object') continue;
    const id = typeof d.id === 'string' && /^d\d+$/.test(d.id) && !seenD.has(d.id) ? d.id : 'd' + (i + 1);
    seenD.add(id);
    const eligibleIds = Array.isArray(d.eligibleIds)
      ? d.eligibleIds.filter((eid, pos, arr) => earnerIds.has(eid) && arr.indexOf(eid) === pos)
      : [];
    if (!eligibleIds.length) eligibleIds.push(earners[0].id);
    const currentId = eligibleIds.includes(d.currentId) ? d.currentId : eligibleIds[0];
    dependents.push({
      id,
      kind: ['c', 'p', 's', 'o'].includes(d.kind) ? d.kind : 'o',
      customLabel: typeof d.customLabel === 'string' ? d.customLabel.slice(0, 24) : '',
      eligibleIds,
      currentId
    });
  }

  const maxE = earners.reduce((m, e) => Math.max(m, Number(e.id.slice(1)) || 0), 0);
  const maxD = dependents.reduce((m, d) => Math.max(m, Number(d.id.slice(1)) || 0), 0);
  return {
    schemaVersion: SCHEMA_VERSION,
    nextEarnerNum: Math.max(maxE + 1, Number(raw.nextEarnerNum) || 0),
    nextDepNum: Math.max(maxD + 1, Number(raw.nextDepNum) || 0),
    earners,
    dependents
  };
}

function cloneState(s) {
  return JSON.parse(JSON.stringify(s));
}

function loadInitialState() {
  const fromHash = decodeShareHash(location.hash);
  if (fromHash) {
    const cleaned = sanitizeState(fromHash);
    if (cleaned) return { state: cleaned, isShared: true };
  }
  try {
    const stored = localStorage.getItem(stateStorageKey);
    if (stored) {
      const parsed = JSON.parse(stored);
      const cleaned = sanitizeState(parsed);
      if (cleaned) return { state: cleaned, isShared: false };
    }
  } catch {}
  return { state: makePreset('dual2'), isShared: false };
}

let { state, isShared } = loadInitialState();
window.hasUnsavedWork = () => isShared;

function persistState() {
  if (isShared) {
    isShared = false;
    el('sharedNotice').hidden = true;
    if (location.protocol !== 'file:' && location.hash) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch {}
    }
  }
  try {
    localStorage.setItem(stateStorageKey, JSON.stringify(state));
  } catch {}
}

function updateResultsOnly() {
  const t = currentDict();
  const res = optimizeAttachment(state.earners, state.dependents);

  el('sharedNotice').hidden = !isShared;
  el('bestMonthly').textContent = fmtNtd(res.optimal.total);
  el('bestAnnual').textContent = fmt(t.annualTotal, { amount: fmtNtd(res.optimal.annualTotal) });

  const badge = el('savingsBadge');
  const compare = el('compareLine');
  if (res.monthlySavings > 0) {
    badge.textContent = fmt(t.saveAnnual, { amount: fmtNtd(res.annualSavings) });
    compare.textContent = fmt(t.saveMonthly, { amount: fmtNtd(res.monthlySavings) });
  } else {
    badge.textContent = state.dependents.length ? t.alreadyBest : '';
    compare.textContent = res.savingsVsWorst > 0
      ? fmt(t.vsWorstNote, { amount: fmtNtd(res.savingsVsWorst) })
      : '';
  }

  const list = el('breakdownList');
  list.replaceChildren();
  const depMap = new Map(state.dependents.map(d => [d.id, d]));

  res.optimal.perEarner.forEach((group, idx) => {
    const earner = state.earners[idx];
    const row = document.createElement('li');
    row.className = 'breakdown-row' + (group.dependentIds.length ? ' is-active' : '');

    const top = document.createElement('div');
    top.className = 'breakdown-top';
    const nameEl = document.createElement('span');
    nameEl.className = 'breakdown-earner';
    nameEl.textContent = defaultEarnerLabel(earner, idx, t) + ' (' + fmtNtd(group.unitCost) + ')';
    const subEl = document.createElement('span');
    subEl.className = 'breakdown-sub';
    subEl.dir = 'ltr';
    subEl.textContent = fmtNtd(group.subtotal);
    top.append(nameEl, subEl);

    const meta = document.createElement('div');
    meta.className = 'breakdown-meta';
    if (group.dependentIds.length) {
      const names = group.dependentIds
        .map(id => defaultDependentLabel(depMap.get(id), state.dependents, t))
        .join('、');
      const members = document.createElement('span');
      members.textContent = defaultEarnerLabel(earner, idx, t) + ' + ' + names;
      meta.append(members);
      if (group.freeDependents > 0) {
        const cap = document.createElement('span');
        cap.className = 'cap-pill';
        cap.textContent = fmt(t.freeBadge, { n: group.freeDependents });
        meta.append(cap);
      }
    } else {
      const selfNote = document.createElement('span');
      selfNote.textContent = t.selfOnlyNote;
      meta.append(selfNote);
    }

    row.append(top, meta);
    list.append(row);
  });

  el('noDepsNote').hidden = state.dependents.length > 0;
  el('cat6Note').hidden = !res.hasHighUnitOverCat6;
}

function renderEarners() {
  const t = currentDict();
  const wrap = el('earnersList');
  wrap.replaceChildren();
  el('addEarner').disabled = state.earners.length >= 4;

  state.earners.forEach((earner, idx) => {
    const card = document.createElement('div');
    card.className = 'item-card';

    const row1 = document.createElement('div');
    row1.className = 'item-row';

    const nameGroup = document.createElement('label');
    nameGroup.className = 'field-group compact';
    const nameLbl = document.createElement('span');
    nameLbl.className = 'field-label';
    nameLbl.textContent = t.earnerNameLabel;
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.maxLength = 20;
    nameInput.placeholder = defaultEarnerLabel({ ...earner, customLabel: '' }, idx, t);
    nameInput.value = earner.customLabel || '';
    nameInput.addEventListener('input', () => {
      earner.customLabel = nameInput.value;
      persistState();
      updateResultsOnly();
      syncDependentEarnerLabels();
    });
    nameGroup.append(nameLbl, nameInput);

    const statusGroup = document.createElement('label');
    statusGroup.className = 'field-group';
    const statusLbl = document.createElement('span');
    statusLbl.className = 'field-label';
    statusLbl.textContent = t.statusLabel;
    const statusSel = document.createElement('select');
    for (const [key, textKey] of [['employed', 'statusEmployed'], ['union', 'statusUnion'], ['employer', 'statusEmployer']]) {
      statusSel.add(new Option(t[textKey], key));
    }
    statusSel.value = earner.status;
    statusGroup.append(statusLbl, statusSel);

    row1.append(nameGroup, statusGroup);

    if (state.earners.length > 1) {
      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'remove-btn';
      rmBtn.textContent = t.removeEarner;
      rmBtn.onclick = () => {
        const snapshot = cloneState(state);
        const removedName = defaultEarnerLabel(earner, idx, currentDict());
        state.earners = state.earners.filter(item => item.id !== earner.id);
        const fallbackId = state.earners[0].id;
        for (const dep of state.dependents) {
          dep.eligibleIds = dep.eligibleIds.filter(id => id !== earner.id);
          if (!dep.eligibleIds.length) dep.eligibleIds.push(fallbackId);
          if (!dep.eligibleIds.includes(dep.currentId)) dep.currentId = dep.eligibleIds[0];
        }
        persistState();
        renderAll();
        showToast(fmt(currentDict().undoDeleted, { name: removedName }), 4200, () => {
          state = snapshot;
          persistState();
          renderAll();
        });
      };
      row1.append(rmBtn);
    }

    const row2 = document.createElement('div');
    row2.className = 'item-row';

    const salaryGroup = document.createElement('label');
    salaryGroup.className = 'field-group compact';
    const salaryLbl = document.createElement('span');
    salaryLbl.className = 'field-label';
    salaryLbl.textContent = t.salaryLabel;
    const salaryInput = document.createElement('input');
    salaryInput.type = 'number';
    salaryInput.inputMode = 'numeric';
    salaryInput.min = '0';
    salaryInput.max = '999999';
    salaryInput.step = '100';
    salaryInput.value = String(NHI_TIERS[earner.tierIndex]);
    salaryGroup.append(salaryLbl, salaryInput);

    const tierGroup = document.createElement('label');
    tierGroup.className = 'field-group';
    const tierLbl = document.createElement('span');
    tierLbl.className = 'field-label';
    tierLbl.textContent = t.tierLabel;
    const tierSel = document.createElement('select');
    NHI_TIERS.forEach((amount, ti) => {
      tierSel.add(new Option(fmt(t.tierOption, { level: ti + 1, amount: amount.toLocaleString('en-US') }), String(ti)));
    });
    tierSel.value = String(earner.tierIndex);
    tierGroup.append(tierLbl, tierSel);

    row2.append(salaryGroup, tierGroup);

    const readout = document.createElement('div');
    readout.className = 'unit-readout';
    const unitText = document.createElement('span');
    const unitVal = document.createElement('strong');
    unitVal.dir = 'ltr';
    const refreshCardUnit = () => {
      const unit = unitPremium(NHI_TIERS[earner.tierIndex], earner.status);
      unitText.textContent = fmt(currentDict().perPersonUnit, { amount: '' }).trim();
      unitVal.textContent = fmtNtd(unit);
    };
    refreshCardUnit();
    readout.append(unitText, unitVal);

    statusSel.onchange = () => {
      earner.status = statusSel.value;
      refreshCardUnit();
      persistState();
      updateResultsOnly();
    };

    salaryInput.addEventListener('input', () => {
      const val = Number(salaryInput.value);
      if (!Number.isFinite(val) || salaryInput.value.trim() === '') return;
      const matched = tierForSalary(val);
      if (earner.tierIndex !== matched.index) {
        earner.tierIndex = matched.index;
        tierSel.value = String(matched.index);
        refreshCardUnit();
        persistState();
        updateResultsOnly();
      }
    });

    tierSel.onchange = () => {
      earner.tierIndex = Number(tierSel.value) || 0;
      salaryInput.value = String(NHI_TIERS[earner.tierIndex]);
      refreshCardUnit();
      persistState();
      updateResultsOnly();
    };

    card.append(row1, row2, readout);
    wrap.append(card);
  });
}

function syncDependentEarnerLabels() {
  const t = currentDict();
  document.querySelectorAll('[data-earner-label-id]').forEach(node => {
    const eid = node.dataset.earnerLabelId;
    const idx = state.earners.findIndex(e => e.id === eid);
    if (idx !== -1) node.textContent = defaultEarnerLabel(state.earners[idx], idx, t);
  });
}

function renderDependents() {
  const t = currentDict();
  const wrap = el('dependentsList');
  wrap.replaceChildren();
  el('addDependent').disabled = state.dependents.length >= 10;

  state.dependents.forEach(dep => {
    const card = document.createElement('div');
    card.className = 'item-card';

    const row1 = document.createElement('div');
    row1.className = 'item-row';

    const kindGroup = document.createElement('label');
    kindGroup.className = 'field-group';
    const kindLbl = document.createElement('span');
    kindLbl.className = 'field-label';
    kindLbl.textContent = t.depRoleLabel;
    const kindSel = document.createElement('select');
    for (const k of ['c', 'p', 's', 'o']) {
      kindSel.add(new Option(depKindLabel(k, t), k));
    }
    kindSel.value = dep.kind;
    kindGroup.append(kindLbl, kindSel);

    const nameGroup = document.createElement('label');
    nameGroup.className = 'field-group compact';
    const nameLbl = document.createElement('span');
    nameLbl.className = 'field-label';
    nameLbl.textContent = t.depNameLabel;
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.maxLength = 20;
    nameInput.placeholder = defaultDependentLabel({ ...dep, customLabel: '' }, state.dependents, t);
    nameInput.value = dep.customLabel || '';
    nameGroup.append(nameLbl, nameInput);

    const rmBtn = document.createElement('button');
    rmBtn.type = 'button';
    rmBtn.className = 'remove-btn';
    rmBtn.textContent = t.removeDependent;
    rmBtn.onclick = () => {
      const snapshot = cloneState(state);
      const removedName = defaultDependentLabel(dep, state.dependents, currentDict());
      state.dependents = state.dependents.filter(item => item.id !== dep.id);
      persistState();
      renderAll();
      showToast(fmt(currentDict().undoDeleted, { name: removedName }), 4200, () => {
        state = snapshot;
        persistState();
        renderAll();
      });
    };

    row1.append(kindGroup, nameGroup, rmBtn);

    const eligGroup = document.createElement('div');
    eligGroup.className = 'field-group';
    const eligLbl = document.createElement('span');
    eligLbl.className = 'field-label';
    eligLbl.textContent = t.eligibleLabel;
    const pills = document.createElement('div');
    pills.className = 'pill-row';

    const curGroup = document.createElement('label');
    curGroup.className = 'field-group';
    const curLbl = document.createElement('span');
    curLbl.className = 'field-label';
    curLbl.textContent = t.currentLabel;
    const curSel = document.createElement('select');

    function rebuildCurrentOptions() {
      const dict = currentDict();
      curSel.replaceChildren();
      state.earners.forEach((e, idx) => {
        if (!dep.eligibleIds.includes(e.id)) return;
        const opt = new Option(defaultEarnerLabel(e, idx, dict), e.id);
        opt.dataset.earnerLabelId = e.id;
        curSel.add(opt);
      });
      if (!dep.eligibleIds.includes(dep.currentId)) {
        dep.currentId = dep.eligibleIds[0];
      }
      curSel.value = dep.currentId;
    }

    state.earners.forEach((e, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'eligible-btn';
      btn.dataset.earnerLabelId = e.id;
      btn.textContent = defaultEarnerLabel(e, idx, t);
      btn.setAttribute('aria-pressed', String(dep.eligibleIds.includes(e.id)));
      btn.onclick = () => {
        const active = dep.eligibleIds.includes(e.id);
        if (active) {
          if (dep.eligibleIds.length <= 1) {
            showToast(currentDict().minEligibleWarn);
            return;
          }
          dep.eligibleIds = dep.eligibleIds.filter(id => id !== e.id);
        } else {
          dep.eligibleIds.push(e.id);
        }
        btn.setAttribute('aria-pressed', String(dep.eligibleIds.includes(e.id)));
        rebuildCurrentOptions();
        persistState();
        updateResultsOnly();
      };
      pills.append(btn);
    });

    rebuildCurrentOptions();
    curSel.onchange = () => {
      dep.currentId = curSel.value;
      persistState();
      updateResultsOnly();
    };

    kindSel.onchange = () => {
      dep.kind = kindSel.value;
      nameInput.placeholder = defaultDependentLabel({ ...dep, customLabel: '' }, state.dependents, currentDict());
      persistState();
      updateResultsOnly();
    };
    nameInput.addEventListener('input', () => {
      dep.customLabel = nameInput.value;
      persistState();
      updateResultsOnly();
    });

    eligGroup.append(eligLbl, pills);
    curGroup.append(curLbl, curSel);
    card.append(row1, eligGroup, curGroup);
    wrap.append(card);
  });
}

function renderAll() {
  renderEarners();
  renderDependents();
  updateResultsOnly();
}

function translate() {
  const code = activeLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  languageSelect.options[0].textContent = t.auto;
  languageSelect.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) node.textContent = t[node.dataset.text];
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'tw-nhi-family', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  renderAll();
}

languageSelect.onchange = () => {
  choice = matchLanguage(languageSelect.value);
  try {
    if (choice) localStorage.setItem(langStorageKey, choice);
    else localStorage.removeItem(langStorageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => {
  if (!choice) translate();
});

el('help').onclick = () => dialog.showModal();

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    event.preventDefault();
    if (!dialog.open) dialog.showModal();
  }
});

function applyPreset(presetId, labelKey) {
  const prev = cloneState(state);
  state = makePreset(presetId);
  persistState();
  renderAll();
  const dict = currentDict();
  showToast(fmt(dict.undoPreset, { name: dict[labelKey] }), 4200, () => {
    state = prev;
    persistState();
    renderAll();
  });
}

el('presetDual2').onclick = () => applyPreset('dual2', 'presetDual2');
el('presetCap4').onclick = () => applyPreset('cap4', 'presetCap4');
el('presetUnionParents').onclick = () => applyPreset('unionParents', 'presetUnionParents');

el('addEarner').onclick = () => {
  if (state.earners.length >= 4) return;
  const num = state.nextEarnerNum++;
  state.earners.push({
    id: 'e' + num,
    kind: state.earners.length === 1 ? 'spouse' : 'family',
    customLabel: '',
    status: 'employed',
    tierIndex: tierIndexForAmount(38200)
  });
  persistState();
  renderAll();
};

el('addDependent').onclick = () => {
  if (state.dependents.length >= 10) return;
  const num = state.nextDepNum++;
  const allEarnerIds = state.earners.map(e => e.id);
  state.dependents.push({
    id: 'd' + num,
    kind: 'c',
    customLabel: '',
    eligibleIds: allEarnerIds,
    currentId: allEarnerIds[0]
  });
  persistState();
  renderAll();
};

el('shareBtn').onclick = async () => {
  const t = currentDict();
  const res = optimizeAttachment(state.earners, state.dependents);
  const depMap = new Map(state.dependents.map(d => [d.id, d]));
  const lines = [
    t.appTitle + ' (' + RELEASE + ')',
    t.monthlyTotal + ': ' + fmtNtd(res.optimal.total) + ' (' + fmt(t.annualTotal, { amount: fmtNtd(res.optimal.annualTotal) }) + ')'
  ];
  if (res.monthlySavings > 0) {
    lines.push(fmt(t.saveMonthly, { amount: fmtNtd(res.monthlySavings) }) + ' / ' + fmt(t.saveAnnual, { amount: fmtNtd(res.annualSavings) }));
  }
  res.optimal.perEarner.forEach((g, idx) => {
    const eLabel = defaultEarnerLabel(state.earners[idx], idx, t);
    const deps = g.dependentIds.map(id => defaultDependentLabel(depMap.get(id), state.dependents, t)).join(', ');
    lines.push('- ' + eLabel + ': ' + fmtNtd(g.subtotal) + (deps ? ' (' + deps + ')' : ''));
  });
  const hash = encodeShareHash(state.earners, state.dependents);
  const baseUrl = location.protocol === 'file:'
    ? 'https://peterkuo.github.io/tw-nhi-family/'
    : location.origin + location.pathname;
  const shareUrl = baseUrl + hash;
  const summary = lines.join('\n') + '\n' + shareUrl;

  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: t.appTitle, text: lines.join('\n'), url: shareUrl });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(summary);
      showToast(t.shareCopied);
      return;
    } catch {}
  }
  showToast(t.shareUnsupported);
};

window.addEventListener('error', () => {
  showToast(currentDict().shareUnsupported, 3000);
});
window.addEventListener('unhandledrejection', () => {
  showToast(currentDict().shareUnsupported, 3000);
});
window.addEventListener('hashchange', () => {
  const fromHash = decodeShareHash(location.hash);
  if (!fromHash) return;
  const cleaned = sanitizeState(fromHash);
  if (!cleaned) return;
  state = cleaned;
  isShared = true;
  renderAll();
});

translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
