'use strict';

// Belgium Company Car Benefit-in-Kind (ATN / VAA) calculation engine.
// Legal basis: Art. 36 §2 WIB 92 (Income Tax Code), FPS Finance / FOD Financiën.
// All monetary amounts are computed in integer EUR cents (1 EUR = 100 cents) to prevent rounding drift.

const LAW_META = Object.freeze({
  region: 'BE',
  taxYear: '2025-2026',
  effectiveFrom: '2025-01-01',
  reviewDue: '2027-01-01',
  authority: 'FOD Financiën / SPF Finances (Art. 36 §2 WIB 92)',
  officialUrl: 'https://financien.belgium.be/nl/ondernemingen/personeel_en_loon/voordelen_van_alle_aard/bedrijfswagens'
});

const TAX_YEARS = Object.freeze({
  2025: Object.freeze({
    year: 2025,
    refCo2Petrol: 71,
    refCo2Diesel: 59,
    minAnnualCents: 165000 // €1,650.00
  }),
  2026: Object.freeze({
    year: 2026,
    refCo2Petrol: 70,
    refCo2Diesel: 58,
    minAnnualCents: 169000 // €1,690.00
  })
});

const AGE_BRACKETS = Object.freeze([
  Object.freeze({ id: 'm0_12', minMonths: 1, maxMonths: 12, pct: 100 }),
  Object.freeze({ id: 'm13_24', minMonths: 13, maxMonths: 24, pct: 94 }),
  Object.freeze({ id: 'm25_36', minMonths: 25, maxMonths: 36, pct: 88 }),
  Object.freeze({ id: 'm37_48', minMonths: 37, maxMonths: 48, pct: 82 }),
  Object.freeze({ id: 'm49_60', minMonths: 49, maxMonths: 60, pct: 76 }),
  Object.freeze({ id: 'm61_plus', minMonths: 61, maxMonths: Infinity, pct: 70 })
]);

const FUEL_TYPES = Object.freeze(['ev', 'petrol', 'diesel']);
const CO2_MIN_TENTHS = 40;   // 4.0%
const CO2_BASE_TENTHS = 55;  // 5.5%
const CO2_MAX_TENTHS = 180;  // 18.0%
const MAX_CATALOG_CENTS = 100_000_000; // €1,000,000.00
const MAX_MARGINAL_BPS = 6500; // 65.00%

const PRESETS = Object.freeze({
  ev: Object.freeze({
    id: 'ev',
    taxYear: 2026,
    catalogEur: 49990,
    fuel: 'ev',
    co2: 0,
    agePct: 100,
    fakeHybrid: false,
    ownContribMonthlyEur: 0,
    marginalRatePct: 53.5
  }),
  phev: Object.freeze({
    id: 'phev',
    taxYear: 2026,
    catalogEur: 56500,
    fuel: 'petrol',
    co2: 19,
    agePct: 100,
    fakeHybrid: false,
    ownContribMonthlyEur: 0,
    marginalRatePct: 53.5
  }),
  petrol: Object.freeze({
    id: 'petrol',
    taxYear: 2026,
    catalogEur: 34200,
    fuel: 'petrol',
    co2: 128,
    agePct: 94,
    fakeHybrid: false,
    ownContribMonthlyEur: 0,
    marginalRatePct: 53.5
  }),
  diesel: Object.freeze({
    id: 'diesel',
    taxYear: 2026,
    catalogEur: 41000,
    fuel: 'diesel',
    co2: 115,
    agePct: 76,
    fakeHybrid: false,
    ownContribMonthlyEur: 0,
    marginalRatePct: 53.5
  })
});

function isLeapYear(year) {
  const y = Number(year);
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

function getDaysInYear(year) {
  return isLeapYear(year) ? 366 : 365;
}

function parseIsoDateUtc(str) {
  if (typeof str !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const ts = Date.UTC(y, mo - 1, d);
  const check = new Date(ts);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d) {
    return null;
  }
  return { year: y, month: mo, day: d, utcMs: ts };
}

function todayUtcIso(now = new Date()) {
  const d = now instanceof Date ? now : new Date(now);
  if (Number.isNaN(d.getTime())) return '2026-01-01';
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function isLawReviewDue(now = new Date()) {
  const current = parseIsoDateUtc(todayUtcIso(now));
  const due = parseIsoDateUtc(LAW_META.reviewDue);
  if (!current || !due) return false;
  return current.utcMs > due.utcMs;
}

// Art. 36 §2 WIB 92: each started month from first registration counts as a full month.
function computeStartedMonths(firstRegIso, calcIso) {
  const reg = parseIsoDateUtc(firstRegIso);
  const calc = parseIsoDateUtc(calcIso);
  if (!reg || !calc) return 1;
  if (calc.utcMs <= reg.utcMs) return 1;
  const months = (calc.year - reg.year) * 12 + (calc.month - reg.month) + 1;
  return Math.max(1, months);
}

function agePctFromMonths(startedMonths) {
  const m = Math.max(1, Math.floor(Number(startedMonths) || 1));
  for (const b of AGE_BRACKETS) {
    if (m >= b.minMonths && m <= b.maxMonths) return b.pct;
  }
  return 70;
}

function clampCentsFromEur(val, fallbackCents = 0, maxCents = MAX_CATALOG_CENTS) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallbackCents;
  return Math.min(maxCents, Math.max(0, Math.round(n * 100)));
}

function clampCo2(val, fallback = 0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(500, Math.max(0, Math.round(n)));
}

function clampAgePct(val) {
  const n = Number(val);
  const valid = AGE_BRACKETS.find(b => b.pct === n);
  return valid ? valid.pct : 100;
}

function normalizeConfig(input = {}) {
  const taxYear = Number(input.taxYear) === 2025 ? 2025 : 2026;
  const daysInYear = getDaysInYear(taxYear);
  const fuel = FUEL_TYPES.includes(input.fuel) ? input.fuel : 'ev';
  const catalogCents = input.catalogCents !== undefined
    ? Math.min(MAX_CATALOG_CENTS, Math.max(0, Math.round(Number(input.catalogCents) || 0)))
    : clampCentsFromEur(input.catalogEur, 4999000);
  const co2 = fuel === 'ev' ? 0 : clampCo2(input.co2, fuel === 'diesel' ? 115 : 128);
  const fakeHybrid = fuel !== 'ev' && Boolean(input.fakeHybrid);
  const agePct = clampAgePct(input.agePct);
  const ownContribMonthlyCents = input.ownContribMonthlyCents !== undefined
    ? Math.min(MAX_CATALOG_CENTS, Math.max(0, Math.round(Number(input.ownContribMonthlyCents) || 0)))
    : clampCentsFromEur(input.ownContribMonthlyEur, 0);

  let daysAvailable = Math.round(Number(input.daysAvailable));
  if (!Number.isFinite(daysAvailable) || daysAvailable < 1) daysAvailable = daysInYear;
  if (daysAvailable > daysInYear) daysAvailable = daysInYear;

  const rawMarginal = (input.marginalRatePct === undefined || input.marginalRatePct === null || input.marginalRatePct === '')
    ? 53.5
    : Number(input.marginalRatePct);
  let marginalBps = Number.isFinite(rawMarginal) ? Math.round(rawMarginal * 100) : 5350;
  if (marginalBps < 0) marginalBps = 0;
  if (marginalBps > MAX_MARGINAL_BPS) marginalBps = MAX_MARGINAL_BPS;

  const firstRegDate = parseIsoDateUtc(input.firstRegDate) ? input.firstRegDate : `${taxYear}-01-15`;
  const calcDate = parseIsoDateUtc(input.calcDate) ? input.calcDate : `${taxYear}-06-01`;
  const useExactDates = Boolean(input.useExactDates);

  return {
    taxYear,
    daysInYear,
    fuel,
    catalogCents,
    co2,
    fakeHybrid,
    agePct,
    ownContribMonthlyCents,
    daysAvailable,
    marginalBps,
    firstRegDate,
    calcDate,
    useExactDates
  };
}

function getRefCo2(taxYear, fuel) {
  const params = TAX_YEARS[taxYear] || TAX_YEARS[2026];
  if (fuel === 'diesel') return params.refCo2Diesel;
  if (fuel === 'petrol') return params.refCo2Petrol;
  return params.refCo2Petrol;
}

function computeCo2Tenths(fuel, co2, refCo2, fakeHybrid) {
  if (fuel === 'ev') {
    return { effectiveCo2: 0, rawTenths: CO2_MIN_TENTHS, co2Tenths: CO2_MIN_TENTHS, clamped: 'min' };
  }
  const effectiveCo2 = fakeHybrid ? Math.round(co2 * 2.5) : co2;
  const rawTenths = CO2_BASE_TENTHS + (effectiveCo2 - refCo2);
  let co2Tenths = rawTenths;
  let clamped = 'none';
  if (rawTenths <= CO2_MIN_TENTHS) {
    co2Tenths = CO2_MIN_TENTHS;
    clamped = 'min';
  } else if (rawTenths >= CO2_MAX_TENTHS) {
    co2Tenths = CO2_MAX_TENTHS;
    clamped = 'max';
  }
  return { effectiveCo2, rawTenths, co2Tenths, clamped };
}

function calculateAtn(input = {}) {
  const cfg = normalizeConfig(input);
  const yearParams = TAX_YEARS[cfg.taxYear];
  const startedMonths = cfg.useExactDates ? computeStartedMonths(cfg.firstRegDate, cfg.calcDate) : null;
  const effectiveAgePct = cfg.useExactDates ? agePctFromMonths(startedMonths) : cfg.agePct;

  const refCo2 = getRefCo2(cfg.taxYear, cfg.fuel);
  const co2Info = computeCo2Tenths(cfg.fuel, cfg.co2, refCo2, cfg.fakeHybrid);

  // Depreciated catalogue value in integer cents
  const depreciatedCatalogCents = Math.round((cfg.catalogCents * effectiveAgePct) / 100);

  // Full-year formula VAA = Catalog * Age% * (6/7) * (CO2_tenths / 1000)
  // Compute in single rational division before rounding to avoid compounding drift.
  const fullYearFormulaCents = Math.round(
    (cfg.catalogCents * effectiveAgePct * 6 * co2Info.co2Tenths) / (100 * 7 * 1000)
  );
  const minAnnualCents = yearParams.minAnnualCents;
  const fullYearMinApplied = fullYearFormulaCents < minAnnualCents;
  const fullYearGrossCents = Math.max(fullYearFormulaCents, minAnnualCents);

  // Own contribution deduction (monthly * 12)
  const fullYearOwnContribCents = cfg.ownContribMonthlyCents * 12;
  const fullYearNetCents = Math.max(0, fullYearGrossCents - fullYearOwnContribCents);
  const monthlyNetCents = Math.round(fullYearNetCents / 12);

  // Pro-rata for daysAvailable / daysInYear (using exact calendar day ratio)
  const isProRata = cfg.daysAvailable < cfg.daysInYear;
  const proRataFormulaCents = isProRata
    ? Math.round((fullYearFormulaCents * cfg.daysAvailable) / cfg.daysInYear)
    : fullYearFormulaCents;
  const proRataMinCents = isProRata
    ? Math.round((minAnnualCents * cfg.daysAvailable) / cfg.daysInYear)
    : minAnnualCents;
  const periodMinApplied = proRataFormulaCents < proRataMinCents;
  const periodGrossCents = Math.max(proRataFormulaCents, proRataMinCents);
  const periodOwnContribCents = isProRata
    ? Math.round((fullYearOwnContribCents * cfg.daysAvailable) / cfg.daysInYear)
    : fullYearOwnContribCents;
  const periodNetCents = Math.max(0, periodGrossCents - periodOwnContribCents);

  // Estimated employee net tax impact at marginal tax rate (incl. municipal surcharge)
  const estAnnualTaxCents = Math.round((periodNetCents * cfg.marginalBps) / 10000);
  const estMonthlyTaxCents = Math.round(
    (Math.round((fullYearNetCents * cfg.marginalBps) / 10000)) / 12
  );

  // Year-over-year comparison (2025 vs 2026) under identical vehicle specs
  const otherYear = cfg.taxYear === 2026 ? 2025 : 2026;
  const otherRefCo2 = getRefCo2(otherYear, cfg.fuel);
  const otherCo2Info = computeCo2Tenths(cfg.fuel, cfg.co2, otherRefCo2, cfg.fakeHybrid);
  const otherFormulaCents = Math.round(
    (cfg.catalogCents * effectiveAgePct * 6 * otherCo2Info.co2Tenths) / (100 * 7 * 1000)
  );
  const otherFullYearGrossCents = Math.max(otherFormulaCents, TAX_YEARS[otherYear].minAnnualCents);
  const otherFullYearNetCents = Math.max(0, otherFullYearGrossCents - fullYearOwnContribCents);
  const deltaVsOtherYearCents = fullYearNetCents - otherFullYearNetCents;

  return {
    config: cfg,
    startedMonths,
    effectiveAgePct,
    refCo2,
    effectiveCo2: co2Info.effectiveCo2,
    co2Tenths: co2Info.co2Tenths,
    co2Clamped: co2Info.clamped,
    depreciatedCatalogCents,
    fullYearFormulaCents,
    minAnnualCents,
    fullYearMinApplied,
    fullYearGrossCents,
    fullYearOwnContribCents,
    fullYearNetCents,
    monthlyNetCents,
    isProRata,
    proRataMinCents,
    periodMinApplied,
    periodGrossCents,
    periodOwnContribCents,
    periodNetCents,
    estAnnualTaxCents,
    estMonthlyTaxCents,
    otherYear,
    otherFullYearNetCents,
    deltaVsOtherYearCents
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    TAX_YEARS,
    AGE_BRACKETS,
    FUEL_TYPES,
    PRESETS,
    CO2_MIN_TENTHS,
    CO2_BASE_TENTHS,
    CO2_MAX_TENTHS,
    isLeapYear,
    getDaysInYear,
    parseIsoDateUtc,
    todayUtcIso,
    isLawReviewDue,
    computeStartedMonths,
    agePctFromMonths,
    clampCentsFromEur,
    normalizeConfig,
    getRefCo2,
    computeCo2Tenths,
    calculateAtn
  };
}
