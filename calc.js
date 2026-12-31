'use strict';

// Belgium Company Car Benefit-in-Kind (ATN / VAA) engine adapter.
// Powered by single-source-of-truth calculator-kit (BigInt exact DAG runtime + calc-descriptor.js).
// Legal basis: Art. 36 §2 WIB 92 (Income Tax Code), FOD Financiën / SPF Finances.

const _CalcKit = (typeof globalThis !== 'undefined' && globalThis.CalculatorKit)
  ? globalThis.CalculatorKit
  : require('./calc-kit.js');
const _CalcDesc = (typeof globalThis !== 'undefined' && globalThis.CalculatorDescriptor)
  ? globalThis.CalculatorDescriptor
  : require('./calc-descriptor.js');

const CALC_ENGINE = _CalcKit.createCalculatorEngine(_CalcDesc);

const LAW_META = Object.freeze({
  region: _CalcDesc.LAW_META.region,
  taxYear: _CalcDesc.LAW_META.taxYear,
  effectiveFrom: _CalcDesc.LAW_META.effectiveFrom,
  reviewDue: _CalcDesc.LAW_META.reviewDue,
  authority: _CalcDesc.LAW_META.authority,
  officialUrl: _CalcDesc.LAW_META.officialUrl
});

const TAX_YEARS = Object.freeze({
  2025: Object.freeze({
    year: 2025,
    refCo2Petrol: Number(_CalcDesc.params.be2025.yearParams['2025'].refCo2Petrol),
    refCo2Diesel: Number(_CalcDesc.params.be2025.yearParams['2025'].refCo2Diesel),
    minAnnualCents: Number(_CalcDesc.params.be2025.yearParams['2025'].minAnnualCents)
  }),
  2026: Object.freeze({
    year: 2026,
    refCo2Petrol: Number(_CalcDesc.params.be2026.yearParams['2026'].refCo2Petrol),
    refCo2Diesel: Number(_CalcDesc.params.be2026.yearParams['2026'].refCo2Diesel),
    minAnnualCents: Number(_CalcDesc.params.be2026.yearParams['2026'].minAnnualCents)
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
const CO2_MIN_TENTHS = Number(_CalcDesc.params.be2026.co2MinTenths);   // 4.0%
const CO2_BASE_TENTHS = Number(_CalcDesc.params.be2026.co2BaseTenths); // 5.5%
const CO2_MAX_TENTHS = Number(_CalcDesc.params.be2026.co2MaxTenths);   // 18.0%
const MAX_CATALOG_CENTS = Number(_CalcDesc.params.be2026.maxCatalogCents); // €1,000,000.00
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
  const res = _CalcKit.parseStrictIsoDate(str);
  if (res.status !== 'ok') return null;
  const v = res.value;
  return { year: v.year, month: v.month, day: v.day, utcMs: v.dayIndex * 86_400_000 };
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
  const status = _CalcKit.checkLawReviewDue(_CalcDesc.LAW_META, now);
  return Boolean(status.due);
}

// Art. 36 §2 WIB 92: each started calendar month from first registration counts as a full month.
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
  const effectiveCo2 = fakeHybrid
    ? Number(_CalcKit.divRoundBigInt(BigInt(Math.round(Number(co2) || 0)) * 5n, 2n, 'HALF_UP'))
    : co2;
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

function toDecStr(minorInt, digits) {
  return _CalcKit.formatMinorToDecimalString(BigInt(minorInt), digits, '.');
}

function evaluateAtnStrict(rawInput = {}, options = {}) {
  const yearStr = String(rawInput.taxYear ?? '2026');
  const evalDate = options.evaluationDate || (yearStr === '2025' ? '2025-06-01' : '2026-06-01');
  return CALC_ENGINE.evaluate(rawInput, { evaluationDate: evalDate, now: options.now || new Date() });
}

function calculateAtn(input = {}) {
  const cfg = normalizeConfig(input);
  const startedMonths = cfg.useExactDates ? computeStartedMonths(cfg.firstRegDate, cfg.calcDate) : null;
  const effectiveAgePct = cfg.useExactDates ? agePctFromMonths(startedMonths) : cfg.agePct;

  const evalDate = cfg.taxYear === 2025 ? '2025-06-01' : '2026-06-01';
  const engineRes = CALC_ENGINE.evaluate({
    taxYear: String(cfg.taxYear),
    catalogValue: toDecStr(cfg.catalogCents, 2),
    fuelType: cfg.fuel,
    co2GPerKm: String(cfg.co2),
    agePct: String(effectiveAgePct),
    ownContribMonthly: toDecStr(cfg.ownContribMonthlyCents, 2),
    daysAvailable: String(cfg.daysAvailable),
    marginalRatePct: toDecStr(cfg.marginalBps, 2),
    fakeHybrid: cfg.fakeHybrid
  }, { evaluationDate: evalDate });

  if (!engineRes.actionsAllowed || !engineRes.snapshot) {
    throw new Error(`calculator-kit evaluation failed: ${engineRes.reason || engineRes.status}`);
  }

  const out = engineRes.snapshot.outputs;
  const num = key => Number(out[key]);

  return {
    config: cfg,
    actionsAllowed: engineRes.actionsAllowed,
    ruleSetId: engineRes.ruleSetId,
    engineVersion: engineRes.snapshot.engineVersion,
    snapshot: engineRes.snapshot,
    startedMonths,
    effectiveAgePct,
    refCo2: num('refCo2'),
    effectiveCo2: num('effectiveCo2'),
    co2Tenths: num('co2Tenths'),
    co2Clamped: String(out.co2Clamped),
    depreciatedCatalogCents: num('depreciatedCatalogCents'),
    fullYearFormulaCents: num('fullYearFormulaCents'),
    minAnnualCents: num('minAnnualCents'),
    fullYearMinApplied: Boolean(out.fullYearMinApplied),
    fullYearGrossCents: num('fullYearGrossCents'),
    fullYearOwnContribCents: num('fullYearOwnContribCents'),
    fullYearNetCents: num('fullYearNetCents'),
    monthlyNetCents: num('monthlyNetCents'),
    isProRata: Boolean(out.isProRata),
    proRataMinCents: num('proRataMinCents'),
    periodMinApplied: Boolean(out.periodMinApplied),
    periodGrossCents: num('periodGrossCents'),
    periodOwnContribCents: num('periodOwnContribCents'),
    periodNetCents: num('periodNetCents'),
    estAnnualTaxCents: num('estAnnualTaxCents'),
    estMonthlyTaxCents: num('estMonthlyTaxCents'),
    otherYear: num('otherYear'),
    otherFullYearNetCents: num('otherFullYearNetCents'),
    deltaVsOtherYearCents: num('deltaVsOtherYearCents'),
    otherMinusCurrentCents: num('otherMinusCurrentCents')
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    CALC_ENGINE,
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
    evaluateAtnStrict,
    calculateAtn
  };
}
