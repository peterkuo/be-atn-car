'use strict';

const el = id => document.getElementById(id);
const langStorageKey = 'be-atn-car.language';
const stateStorageKey = 'be-atn-car.state';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const toastUndo = el('toastUndo');

let toastTimer = 0;
let undoHandler = null;
function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? (options.onUndo ? 4500 : 1800);
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  undoHandler = typeof options.onUndo === 'function' ? options.onUndo : null;
  if (toastUndo) {
    toastUndo.hidden = !undoHandler;
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    undoHandler = null;
    if (toastUndo) toastUndo.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}
if (toastUndo) {
  toastUndo.onclick = () => {
    const fn = undoHandler;
    undoHandler = null;
    clearTimeout(toastTimer);
    toast.classList.remove('show');
    toastUndo.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
    if (fn) fn();
  };
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

const DEFAULT_STATE = {
  presetId: 'ev',
  taxYear: 2026,
  catalogEur: 49990,
  fuel: 'ev',
  co2: 0,
  agePct: 100,
  ownContribMonthlyEur: 0,
  daysAvailable: 365,
  marginalRatePct: 53.5,
  fakeHybrid: false,
  useExactDates: false,
  firstRegDate: '2026-01-15',
  calcDate: '2026-06-01'
};

let state = { ...DEFAULT_STATE };
let activeTab = 'calc';

function loadInitialState() {
  // Prefer privacy-safe URL hash params if shared, else localStorage, else Belgian EV preset.
  try {
    const rawHash = location.hash && location.hash.startsWith('#') ? location.hash.slice(1) : '';
    if (rawHash && rawHash.includes('=')) {
      const hp = new URLSearchParams(rawHash);
      const parsed = {};
      if (hp.has('y')) parsed.taxYear = Number(hp.get('y'));
      if (hp.has('v')) parsed.catalogEur = Number(hp.get('v'));
      if (hp.has('f')) parsed.fuel = hp.get('f');
      if (hp.has('c')) parsed.co2 = Number(hp.get('c'));
      if (hp.has('a')) parsed.agePct = Number(hp.get('a'));
      if (hp.has('o')) parsed.ownContribMonthlyEur = Number(hp.get('o'));
      if (hp.has('d')) parsed.daysAvailable = Number(hp.get('d'));
      if (hp.has('m')) parsed.marginalRatePct = Number(hp.get('m'));
      if (hp.has('fh')) parsed.fakeHybrid = hp.get('fh') === '1';
      if (hp.has('p')) parsed.presetId = hp.get('p');
      if (Object.keys(parsed).length > 0) {
        const norm = normalizeConfig({ ...DEFAULT_STATE, ...parsed });
        state = {
          presetId: parsed.presetId || '',
          taxYear: norm.taxYear,
          catalogEur: norm.catalogCents / 100,
          fuel: norm.fuel,
          co2: norm.co2,
          agePct: norm.agePct,
          ownContribMonthlyEur: norm.ownContribMonthlyCents / 100,
          daysAvailable: norm.daysAvailable,
          marginalRatePct: norm.marginalBps / 100,
          fakeHybrid: norm.fakeHybrid,
          useExactDates: false,
          firstRegDate: norm.firstRegDate,
          calcDate: norm.calcDate
        };
        return;
      }
    }
  } catch {}
  try {
    const saved = localStorage.getItem(stateStorageKey);
    if (saved) {
      const raw = JSON.parse(saved);
      if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
        const norm = normalizeConfig({ ...DEFAULT_STATE, ...raw });
        state = {
          presetId: typeof raw.presetId === 'string' ? raw.presetId : '',
          taxYear: norm.taxYear,
          catalogEur: norm.catalogCents / 100,
          fuel: norm.fuel,
          co2: norm.co2,
          agePct: norm.agePct,
          ownContribMonthlyEur: norm.ownContribMonthlyCents / 100,
          daysAvailable: norm.daysAvailable,
          marginalRatePct: norm.marginalBps / 100,
          fakeHybrid: norm.fakeHybrid,
          useExactDates: norm.useExactDates,
          firstRegDate: norm.firstRegDate,
          calcDate: norm.calcDate
        };
      }
    }
  } catch {}
}

function saveState() {
  try { localStorage.setItem(stateStorageKey, JSON.stringify(state)); } catch {}
}

function formatEur(cents, lang) {
  const num = cents / 100;
  try {
    return new Intl.NumberFormat(lang === 'nl' ? 'nl-BE' : 'en-BE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(num);
  } catch {
    return '€ ' + num.toFixed(2);
  }
}

function formatPct(tenthsOrVal, lang, decimals = 1) {
  const str = Number(tenthsOrVal).toFixed(decimals);
  return (lang === 'nl' ? str.replace('.', ',') : str) + '%';
}

function formatMsg(template, vars) {
  let out = String(template || '');
  for (const [k, v] of Object.entries(vars || {})) {
    out = out.replaceAll('{' + k + '}', String(v));
  }
  return out;
}

function syncInputsFromState() {
  el('catalogInput').value = String(state.catalogEur);
  el('co2Input').value = String(state.fuel === 'ev' ? 0 : state.co2);
  el('co2Input').disabled = state.fuel === 'ev';
  el('ownContribInput').value = String(state.ownContribMonthlyEur);
  el('daysInput').value = String(state.daysAvailable);
  el('daysInput').max = String(getDaysInYear(state.taxYear));
  el('marginalInput').value = String(state.marginalRatePct);
  el('fakeHybridCheck').checked = Boolean(state.fakeHybrid);
  el('fakeHybridCheck').disabled = state.fuel === 'ev';
  el('useExactDatesCheck').checked = Boolean(state.useExactDates);
  el('firstRegInput').value = state.firstRegDate;
  el('calcDateInput').value = state.calcDate;
  el('exactDatesRow').hidden = !state.useExactDates;
}

function setMobileTab(tab) {
  activeTab = tab === 'result' ? 'result' : 'calc';
  const isCalc = activeTab === 'calc';
  el('tabCalc').setAttribute('aria-selected', String(isCalc));
  el('tabResult').setAttribute('aria-selected', String(!isCalc));
  el('panelCalc').classList.toggle('is-active', isCalc);
  el('panelResult').classList.toggle('is-active', !isCalc);
}

function checkCatalogue() {
  const input = el('catalogInput');
  const strict = input.value !== '' && input.validity.valid && evaluateAtnStrict({
    taxYear: String(state.taxYear),
    catalogValue: input.value,
    fuelType: state.fuel,
    co2GPerKm: String(state.fuel === 'ev' ? 0 : state.co2),
    agePct: String(state.agePct),
    ownContribMonthly: String(state.ownContribMonthlyEur),
    daysAvailable: String(state.daysAvailable),
    marginalRatePct: String(state.marginalRatePct),
    fakeHybrid: Boolean(state.fakeHybrid)
  }).actionsAllowed;
  const ok = Boolean(strict);
  input.setAttribute('aria-invalid', String(!ok));
  el('catalogLimit').textContent = (ok ? '' : currentLang() === 'nl' ? 'Ongeldige prijs. ' : 'Invalid price. ') + '€ 0 – 1 000 000';
  document.body.classList.toggle('invalid-price', !ok);
  el('tabResult').disabled = !ok;
  return ok;
}

function render() {
  if (!checkCatalogue()) return;
  const lang = currentLang();
  const t = messages[lang];
  const res = calculateAtn(state);

  // Law expiry check (R130)
  const expired = isLawReviewDue(new Date());
  const banner = el('lawExpiredBanner');
  banner.hidden = !expired;
  if (expired) {
    el('lawExpiredText').textContent = formatMsg(t.lawExpiredBanner, { year: LAW_META.taxYear });
  }

  // Pressed states for presets, tax year, fuel, age brackets
  for (const pid of ['ev', 'phev', 'petrol', 'diesel']) {
    const btn = el('preset' + pid[0].toUpperCase() + pid.slice(1));
    if (btn) btn.setAttribute('aria-pressed', String(state.presetId === pid));
  }
  el('year2026').setAttribute('aria-pressed', String(res.config.taxYear === 2026));
  el('year2025').setAttribute('aria-pressed', String(res.config.taxYear === 2025));
  el('fuelEv').setAttribute('aria-pressed', String(res.config.fuel === 'ev'));
  el('fuelPetrol').setAttribute('aria-pressed', String(res.config.fuel === 'petrol'));
  el('fuelDiesel').setAttribute('aria-pressed', String(res.config.fuel === 'diesel'));

  for (const b of AGE_BRACKETS) {
    const ageBtn = el('age' + b.pct);
    if (ageBtn) {
      ageBtn.setAttribute('aria-pressed', String(res.effectiveAgePct === b.pct));
      ageBtn.disabled = res.config.useExactDates;
    }
  }

  // Started months hint when exact dates enabled
  const smNote = el('startedMonthsNote');
  if (res.config.useExactDates && res.startedMonths !== null) {
    smNote.hidden = false;
    smNote.textContent = formatMsg(t.startedMonthsNote, {
      months: res.startedMonths,
      pct: res.effectiveAgePct
    });
  } else {
    smNote.hidden = true;
  }

  // CO2 pills & ref note
  const co2PctStr = formatPct(res.co2Tenths / 10, lang, 1);
  el('co2PctPill').textContent = co2PctStr;
  el('co2RefNote').textContent = res.config.fuel === 'ev'
    ? t.co2EvNote
    : formatMsg(t.co2RefNote, { year: res.config.taxYear, ref: res.refCo2 });

  // Hero & mobile live strip
  const monthlyStr = formatEur(res.monthlyNetCents, lang);
  const annualStr = formatEur(res.fullYearNetCents, lang);
  el('stripMonthlyVaa').textContent = monthlyStr;
  el('stripAnnualVaa').textContent = annualStr;
  el('monthlyVaaOut').textContent = monthlyStr;
  el('annualVaaOut').textContent = annualStr;

  const pill = el('statusPill');
  pill.classList.toggle('is-warn', res.fullYearMinApplied || res.co2Clamped === 'max');
  if (res.fullYearMinApplied) {
    pill.textContent = formatMsg(t.statusMinApplied, {
      min: (res.minAnnualCents / 100).toLocaleString(lang === 'nl' ? 'nl-BE' : 'en-BE')
    });
  } else if (res.config.fuel === 'ev') {
    pill.textContent = t.statusEvFloor;
  } else if (res.co2Clamped === 'max') {
    pill.textContent = t.statusCapMax;
  } else {
    pill.textContent = formatMsg(t.statusStandard, { pct: co2PctStr.replace('%', ''), age: res.effectiveAgePct });
  }

  const rateStr = formatPct(res.config.marginalBps / 100, lang, 1);
  el('taxImpactLabel').textContent = formatMsg(t.heroTaxLabel, { rate: rateStr.replace('%', '') });
  el('monthlyTaxOut').textContent = formatEur(res.estMonthlyTaxCents, lang);
  el('annualTaxSub').textContent = formatMsg(t.heroTaxSub, { annual: formatEur(res.estAnnualTaxCents, lang) });

  const prNote = el('proRataNote');
  if (res.isProRata) {
    prNote.hidden = false;
    prNote.textContent = formatMsg(t.proRataNote, {
      days: res.config.daysAvailable,
      totalDays: res.config.daysInYear,
      amount: formatEur(res.periodNetCents, lang)
    });
  } else {
    prNote.hidden = true;
  }

  // Trace table
  el('dtCatalog').textContent = formatMsg(t.stepCatalog, { age: res.effectiveAgePct });
  el('ddCatalog').textContent = formatEur(res.depreciatedCatalogCents, lang);
  el('ddCo2').textContent = co2PctStr;
  el('ddFormula').textContent = formatEur(res.fullYearFormulaCents, lang);
  el('dtMinFloor').textContent = formatMsg(t.stepMinFloor, { year: res.config.taxYear });
  el('ddMinFloor').textContent = formatEur(res.minAnnualCents, lang);

  const ownRow = el('rowOwnContrib');
  if (res.fullYearOwnContribCents > 0) {
    ownRow.hidden = false;
    el('ddOwnContrib').textContent = '− ' + formatEur(res.fullYearOwnContribCents, lang);
  } else {
    ownRow.hidden = true;
  }
  el('ddTotal').textContent = annualStr;

  const deltaSign = res.deltaVsOtherYearCents < 0 ? '+' : res.deltaVsOtherYearCents > 0 ? '−' : '±';
  const deltaAbs = formatEur(Math.abs(res.deltaVsOtherYearCents), lang);
  el('compareLine').textContent = formatMsg(t.compareLine, {
    otherYear: res.otherYear,
    otherVal: formatEur(res.otherFullYearNetCents, lang),
    delta: deltaSign + deltaAbs,
    year: res.config.taxYear
  });

  el('printHeaderSub').textContent = formatMsg(t.printHeaderSub, { year: res.config.taxYear });
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    el(id).setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (t[key] !== undefined) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'be-atn-car', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

function buildSharePayload() {
  const lang = currentLang();
  const res = calculateAtn(state);
  const params = new URLSearchParams({
    y: String(res.config.taxYear),
    v: String(res.config.catalogCents / 100),
    f: res.config.fuel,
    c: String(res.config.co2),
    a: String(res.effectiveAgePct),
    o: String(res.config.ownContribMonthlyCents / 100),
    d: String(res.config.daysAvailable),
    m: String(res.config.marginalBps / 100),
    fh: res.config.fakeHybrid ? '1' : '0'
  });
  if (state.presetId) params.set('p', state.presetId);
  const baseUrl = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
  const shareUrl = baseUrl ? `${baseUrl}#${params.toString()}` : '';
  const line = lang === 'nl'
    ? `BE VAA/ATN (${res.config.taxYear}): ${formatEur(res.monthlyNetCents, lang)}/mnd (${formatEur(res.fullYearNetCents, lang)}/jr) — Catalogus ${formatEur(res.config.catalogCents, lang)}, ${res.config.fuel.toUpperCase()} ${res.config.co2} g/km, ${res.effectiveAgePct}%`
    : `BE VAA/ATN (${res.config.taxYear}): ${formatEur(res.monthlyNetCents, lang)}/mo (${formatEur(res.fullYearNetCents, lang)}/yr) — Catalogue ${formatEur(res.config.catalogCents, lang)}, ${res.config.fuel.toUpperCase()} ${res.config.co2} g/km, ${res.effectiveAgePct}%`;
  return { shareUrl, text: shareUrl ? `${line}\n${shareUrl}` : line, title: document.title };
}

async function copyTextSafe(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

// Event Wiring
language.onchange = () => {
  choice = matchLanguage(language.value);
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
window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

el('tabCalc').onclick = () => setMobileTab('calc');
el('tabResult').onclick = () => setMobileTab('result');
el('stripViewBtn').onclick = () => setMobileTab('result');

for (const pid of ['ev', 'phev', 'petrol', 'diesel']) {
  el('preset' + pid[0].toUpperCase() + pid.slice(1)).onclick = () => {
    const p = PRESETS[pid];
    state = {
      ...state,
      presetId: p.id,
      taxYear: p.taxYear,
      catalogEur: p.catalogEur,
      fuel: p.fuel,
      co2: p.co2,
      agePct: p.agePct,
      fakeHybrid: p.fakeHybrid,
      ownContribMonthlyEur: p.ownContribMonthlyEur,
      marginalRatePct: p.marginalRatePct,
      daysAvailable: getDaysInYear(p.taxYear),
      useExactDates: false
    };
    syncInputsFromState();
    saveState();
    render();
  };
}

for (const yr of [2026, 2025]) {
  el('year' + yr).onclick = () => {
    const prevDays = getDaysInYear(state.taxYear);
    const nextDays = getDaysInYear(yr);
    state.taxYear = yr;
    if (state.daysAvailable === prevDays || state.daysAvailable > nextDays) {
      state.daysAvailable = nextDays;
    }
    state.presetId = '';
    syncInputsFromState();
    saveState();
    render();
  };
}

for (const f of ['ev', 'petrol', 'diesel']) {
  el('fuel' + f[0].toUpperCase() + f.slice(1)).onclick = () => {
    state.fuel = f;
    if (f === 'ev') {
      state.co2 = 0;
      state.fakeHybrid = false;
    } else if (state.co2 === 0) {
      state.co2 = f === 'diesel' ? 115 : 128;
    }
    state.presetId = '';
    syncInputsFromState();
    saveState();
    render();
  };
}

for (const b of AGE_BRACKETS) {
  el('age' + b.pct).onclick = () => {
    state.agePct = b.pct;
    state.useExactDates = false;
    state.presetId = '';
    syncInputsFromState();
    saveState();
    render();
  };
}

el('catalogInput').oninput = () => {
  if (!checkCatalogue()) return;
  state.catalogEur = el('catalogInput').valueAsNumber;
  state.presetId = '';
  saveState();
  render();
};

el('co2Input').oninput = () => {
  const val = Number(el('co2Input').value);
  state.co2 = Number.isFinite(val) && val >= 0 ? Math.min(500, Math.round(val)) : 0;
  state.presetId = '';
  saveState();
  render();
};

el('ownContribInput').oninput = () => {
  const val = Number(el('ownContribInput').value);
  state.ownContribMonthlyEur = Number.isFinite(val) && val >= 0 ? Math.min(10000, val) : 0;
  state.presetId = '';
  saveState();
  render();
};

el('marginalInput').oninput = () => {
  const val = Number(el('marginalInput').value);
  state.marginalRatePct = Number.isFinite(val) && val >= 0 ? Math.min(65, val) : 0;
  saveState();
  render();
};

el('daysInput').oninput = () => {
  const maxD = getDaysInYear(state.taxYear);
  const val = Number(el('daysInput').value);
  state.daysAvailable = Number.isFinite(val) && val >= 1 ? Math.min(maxD, Math.round(val)) : maxD;
  saveState();
  render();
};

el('fakeHybridCheck').onchange = () => {
  state.fakeHybrid = el('fakeHybridCheck').checked;
  state.presetId = '';
  saveState();
  render();
};

el('useExactDatesCheck').onchange = () => {
  state.useExactDates = el('useExactDatesCheck').checked;
  el('exactDatesRow').hidden = !state.useExactDates;
  saveState();
  render();
};

el('firstRegInput').onchange = () => {
  if (el('firstRegInput').value) state.firstRegDate = el('firstRegInput').value;
  saveState();
  render();
};

el('calcDateInput').onchange = () => {
  if (el('calcDateInput').value) state.calcDate = el('calcDateInput').value;
  saveState();
  render();
};

el('shareBtn').onclick = async () => {
  if (!checkCatalogue()) return;
  const t = messages[currentLang()];
  const payload = buildSharePayload();
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share(payload.shareUrl
        ? { title: payload.title, text: payload.text, url: payload.shareUrl }
        : { title: payload.title, text: payload.text });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  const ok = await copyTextSafe(payload.text);
  showToast(ok ? t.shareCopied : t.shareFailed);
};

el('copyBtn').onclick = async () => {
  if (!checkCatalogue()) return;
  const lang = currentLang();
  const t = messages[lang];
  const res = calculateAtn(state);
  const lines = [
    `${t.printHeaderTitle} (${res.config.taxYear})`,
    `${t.catalogLabel}: ${formatEur(res.config.catalogCents, lang)} · ${t.ageLabel}: ${res.effectiveAgePct}%`,
    `CO₂: ${res.effectiveCo2} g/km (${formatPct(res.co2Tenths / 10, lang, 1)}) · Ref: ${res.refCo2} g/km`,
    `${t.heroMonthlyLabel}: ${formatEur(res.monthlyNetCents, lang)}`,
    `${t.heroAnnualLabel}: ${formatEur(res.fullYearNetCents, lang)}`,
    `${formatMsg(t.heroTaxLabel, { rate: formatPct(res.config.marginalBps / 100, lang, 1).replace('%', '') })}: ${formatEur(res.estMonthlyTaxCents, lang)}${lang === 'nl' ? '/mnd' : '/mo'}`,
    t.disclaimerText
  ].join('\n');
  const ok = await copyTextSafe(lines);
  showToast(ok ? t.copied : t.shareFailed);
};

el('printBtn').onclick = () => {
  if (!checkCatalogue()) return;
  window.print();
};

el('resetBtn').onclick = () => {
  const t = messages[currentLang()];
  const snapshot = { ...state };
  state = { ...DEFAULT_STATE };
  syncInputsFromState();
  saveState();
  render();
  showToast(t.resetToast, {
    onUndo: () => {
      state = snapshot;
      syncInputsFromState();
      saveState();
      render();
      showToast(messages[currentLang()].restored);
    }
  });
};

loadInitialState();
syncInputsFromState();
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
