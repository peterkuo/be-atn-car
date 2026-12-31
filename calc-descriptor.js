'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "be-atn-car",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "C",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "BE",
    "jurisdiction": "BE-Federal",
    "taxYear": "2025-2026",
    "effectiveFrom": "2025-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "FOD Financiën / SPF Finances (Art. 36 §2 WIB 92)",
    "officialUrl": "https://financien.belgium.be/nl/ondernemingen/personeel_en_loon/voordelen_van_alle_aard/bedrijfswagens",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Brussels",
    "sources": [
      "S1: FOD Financiën / SPF Finances — VAA / ATN Bedrijfswagens 2026 (Petrol 70 g/km, Diesel 58 g/km, EV 4%, min €1,690)",
      "S2: Royal Decree 17 Dec 2025 — CO2 percentage (4.0%–18.0%) & age depreciation (-6%/yr down to 70%)",
      "Income Year 2025 statutory baseline (Petrol 71 g/km, Diesel 59 g/km, min €1,650)"
    ],
    "exclusions": [
      "Excludes employer CO2 solidarity contribution (RSZ/ONSS) and corporate deductibility caps",
      "Estimated net payslip tax uses a user-entered marginal + municipal surcharge rate"
    ],
    "assumptions": [
      "Catalogue value includes options and actual VAT before fleet discounts",
      "2025 and 2026 are 365-day calendar years; age coefficient steps by started calendar month"
    ]
  },
  "ruleSets": [
    {
      "id": "be-2025",
      "from": "2025-01-01",
      "toExclusive": "2026-01-01",
      "paramsRef": "be2025"
    },
    {
      "id": "be-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "be2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "taxYear",
      "type": "enum",
      "options": [
        "2025",
        "2026"
      ],
      "default": "2026",
      "privacy": "public",
      "required": true
    },
    {
      "id": "catalogValue",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "49990.00",
      "privacy": "public",
      "required": true
    },
    {
      "id": "fuelType",
      "type": "enum",
      "options": [
        "ev",
        "petrol",
        "diesel"
      ],
      "default": "ev",
      "privacy": "public",
      "required": true
    },
    {
      "id": "co2GPerKm",
      "type": "integer",
      "min": "0",
      "max": "500",
      "default": "0",
      "privacy": "public",
      "required": true
    },
    {
      "id": "agePct",
      "type": "enum",
      "options": [
        "100",
        "94",
        "88",
        "82",
        "76",
        "70"
      ],
      "default": "100",
      "privacy": "public",
      "required": true
    },
    {
      "id": "ownContribMonthly",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "0",
      "privacy": "public",
      "required": true
    },
    {
      "id": "daysAvailable",
      "type": "integer",
      "min": "1",
      "max": "366",
      "default": "365",
      "privacy": "public",
      "required": true
    },
    {
      "id": "marginalRatePct",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "6500",
      "default": "53.5",
      "privacy": "public",
      "required": true
    },
    {
      "id": "fakeHybrid",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "ev",
      "kind": "synthetic",
      "values": {
        "taxYear": "2026",
        "catalogValue": "49990.00",
        "fuelType": "ev",
        "co2GPerKm": "0",
        "agePct": "100",
        "ownContribMonthly": "0",
        "daysAvailable": "365",
        "marginalRatePct": "53.5",
        "fakeHybrid": false
      }
    },
    {
      "id": "phev",
      "kind": "synthetic",
      "values": {
        "taxYear": "2026",
        "catalogValue": "56500.00",
        "fuelType": "petrol",
        "co2GPerKm": "19",
        "agePct": "100",
        "ownContribMonthly": "0",
        "daysAvailable": "365",
        "marginalRatePct": "53.5",
        "fakeHybrid": false
      }
    },
    {
      "id": "petrol",
      "kind": "synthetic",
      "values": {
        "taxYear": "2026",
        "catalogValue": "34200.00",
        "fuelType": "petrol",
        "co2GPerKm": "128",
        "agePct": "94",
        "ownContribMonthly": "0",
        "daysAvailable": "365",
        "marginalRatePct": "53.5",
        "fakeHybrid": false
      }
    },
    {
      "id": "diesel",
      "kind": "synthetic",
      "values": {
        "taxYear": "2026",
        "catalogValue": "41000.00",
        "fuelType": "diesel",
        "co2GPerKm": "115",
        "agePct": "76",
        "ownContribMonthly": "0",
        "daysAvailable": "365",
        "marginalRatePct": "53.5",
        "fakeHybrid": false
      }
    }
  ],
  "params": {
    "be2025": {
      "yearParams": {
        "2025": {
          "year": "2025",
          "daysInYear": "365",
          "refCo2Petrol": "71",
          "refCo2Diesel": "59",
          "minAnnualCents": "165000",
          "otherYear": "2026",
          "otherRefCo2Petrol": "70",
          "otherRefCo2Diesel": "58",
          "otherMinAnnualCents": "169000"
        },
        "2026": {
          "year": "2026",
          "daysInYear": "365",
          "refCo2Petrol": "70",
          "refCo2Diesel": "58",
          "minAnnualCents": "169000",
          "otherYear": "2025",
          "otherRefCo2Petrol": "71",
          "otherRefCo2Diesel": "59",
          "otherMinAnnualCents": "165000"
        }
      },
      "agePctValues": {
        "70": {
          "pct": "70"
        },
        "76": {
          "pct": "76"
        },
        "82": {
          "pct": "82"
        },
        "88": {
          "pct": "88"
        },
        "94": {
          "pct": "94"
        },
        "100": {
          "pct": "100"
        }
      },
      "co2BaseTenths": "55",
      "co2MinTenths": "40",
      "co2MaxTenths": "180",
      "maxCatalogCents": "100000000"
    },
    "be2026": {
      "yearParams": {
        "2025": {
          "year": "2025",
          "daysInYear": "365",
          "refCo2Petrol": "71",
          "refCo2Diesel": "59",
          "minAnnualCents": "165000",
          "otherYear": "2026",
          "otherRefCo2Petrol": "70",
          "otherRefCo2Diesel": "58",
          "otherMinAnnualCents": "169000"
        },
        "2026": {
          "year": "2026",
          "daysInYear": "365",
          "refCo2Petrol": "70",
          "refCo2Diesel": "58",
          "minAnnualCents": "169000",
          "otherYear": "2025",
          "otherRefCo2Petrol": "71",
          "otherRefCo2Diesel": "59",
          "otherMinAnnualCents": "165000"
        }
      },
      "agePctValues": {
        "70": {
          "pct": "70"
        },
        "76": {
          "pct": "76"
        },
        "82": {
          "pct": "82"
        },
        "88": {
          "pct": "88"
        },
        "94": {
          "pct": "94"
        },
        "100": {
          "pct": "100"
        }
      },
      "co2BaseTenths": "55",
      "co2MinTenths": "40",
      "co2MaxTenths": "180",
      "maxCatalogCents": "100000000"
    }
  },
  "nodes": [
    {
      "id": "catalogChecked",
      "op": "round.clamp",
      "args": [
        "$in.catalogValue"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxCatalogCents"
    },
    {
      "id": "daysInYearRaw",
      "op": "lookup.exact",
      "args": [
        "$p.yearParams",
        "$in.taxYear"
      ],
      "field": "daysInYear"
    },
    {
      "id": "daysInYear",
      "op": "math.add",
      "args": [
        "$n.daysInYearRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "refCo2Petrol",
      "op": "lookup.exact",
      "args": [
        "$p.yearParams",
        "$in.taxYear"
      ],
      "field": "refCo2Petrol"
    },
    {
      "id": "refCo2Diesel",
      "op": "lookup.exact",
      "args": [
        "$p.yearParams",
        "$in.taxYear"
      ],
      "field": "refCo2Diesel"
    },
    {
      "id": "minAnnualCentsRaw",
      "op": "lookup.exact",
      "args": [
        "$p.yearParams",
        "$in.taxYear"
      ],
      "field": "minAnnualCents"
    },
    {
      "id": "minAnnualCents",
      "op": "math.add",
      "args": [
        "$n.minAnnualCentsRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "otherYearRaw",
      "op": "lookup.exact",
      "args": [
        "$p.yearParams",
        "$in.taxYear"
      ],
      "field": "otherYear"
    },
    {
      "id": "otherYear",
      "op": "math.add",
      "args": [
        "$n.otherYearRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "otherRefCo2Petrol",
      "op": "lookup.exact",
      "args": [
        "$p.yearParams",
        "$in.taxYear"
      ],
      "field": "otherRefCo2Petrol"
    },
    {
      "id": "otherRefCo2Diesel",
      "op": "lookup.exact",
      "args": [
        "$p.yearParams",
        "$in.taxYear"
      ],
      "field": "otherRefCo2Diesel"
    },
    {
      "id": "otherMinAnnualCentsRaw",
      "op": "lookup.exact",
      "args": [
        "$p.yearParams",
        "$in.taxYear"
      ],
      "field": "otherMinAnnualCents"
    },
    {
      "id": "otherMinAnnualCents",
      "op": "math.add",
      "args": [
        "$n.otherMinAnnualCentsRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "agePctRaw",
      "op": "lookup.exact",
      "args": [
        "$p.agePctValues",
        "$in.agePct"
      ],
      "field": "pct"
    },
    {
      "id": "agePctNum",
      "op": "math.add",
      "args": [
        "$n.agePctRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isEv",
      "op": "logic.eq",
      "args": [
        "$in.fuelType",
        {
          "literal": "ev"
        }
      ]
    },
    {
      "id": "isDiesel",
      "op": "logic.eq",
      "args": [
        "$in.fuelType",
        {
          "literal": "diesel"
        }
      ]
    },
    {
      "id": "refCo2Selected",
      "op": "logic.if",
      "args": [
        "$n.isDiesel",
        "$n.refCo2Diesel",
        "$n.refCo2Petrol"
      ]
    },
    {
      "id": "refCo2",
      "op": "math.add",
      "args": [
        "$n.refCo2Selected",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "otherRefCo2",
      "op": "logic.if",
      "args": [
        "$n.isDiesel",
        "$n.otherRefCo2Diesel",
        "$n.otherRefCo2Petrol"
      ]
    },
    {
      "id": "fakeHybridCo2",
      "op": "math.mulDivRound",
      "args": [
        "$in.co2GPerKm",
        {
          "int": "5"
        },
        {
          "int": "2"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "iceEffectiveCo2",
      "op": "logic.if",
      "args": [
        "$in.fakeHybrid",
        "$n.fakeHybridCo2",
        "$in.co2GPerKm"
      ]
    },
    {
      "id": "effectiveCo2",
      "op": "logic.if",
      "args": [
        "$n.isEv",
        {
          "int": "0"
        },
        "$n.iceEffectiveCo2"
      ]
    },
    {
      "id": "co2Diff",
      "op": "math.sub",
      "args": [
        "$n.effectiveCo2",
        "$n.refCo2"
      ]
    },
    {
      "id": "rawIceCo2Tenths",
      "op": "math.add",
      "args": [
        "$p.co2BaseTenths",
        "$n.co2Diff"
      ]
    },
    {
      "id": "clampedIceCo2Tenths",
      "op": "round.clamp",
      "args": [
        "$n.rawIceCo2Tenths"
      ],
      "clampMin": "$p.co2MinTenths",
      "clampMax": "$p.co2MaxTenths"
    },
    {
      "id": "co2Tenths",
      "op": "logic.if",
      "args": [
        "$n.isEv",
        "$p.co2MinTenths",
        "$n.clampedIceCo2Tenths"
      ]
    },
    {
      "id": "isCo2Min",
      "op": "logic.lte",
      "args": [
        "$n.rawIceCo2Tenths",
        "$p.co2MinTenths"
      ]
    },
    {
      "id": "isCo2Max",
      "op": "logic.gte",
      "args": [
        "$n.rawIceCo2Tenths",
        "$p.co2MaxTenths"
      ]
    },
    {
      "id": "co2ClampedIceNotMin",
      "op": "logic.if",
      "args": [
        "$n.isCo2Max",
        {
          "literal": "max"
        },
        {
          "literal": "none"
        }
      ]
    },
    {
      "id": "co2ClampedIce",
      "op": "logic.if",
      "args": [
        "$n.isCo2Min",
        {
          "literal": "min"
        },
        "$n.co2ClampedIceNotMin"
      ]
    },
    {
      "id": "co2Clamped",
      "op": "logic.if",
      "args": [
        "$n.isEv",
        {
          "literal": "min"
        },
        "$n.co2ClampedIce"
      ]
    },
    {
      "id": "depreciatedCatalogCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.catalogChecked",
        "$n.agePctNum",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "formulaBase",
      "op": "math.mul",
      "args": [
        "$n.catalogChecked",
        "$n.agePctNum"
      ]
    },
    {
      "id": "formulaNumerator",
      "op": "math.mul",
      "args": [
        "$n.formulaBase",
        "$n.co2Tenths"
      ]
    },
    {
      "id": "fullYearFormulaCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.formulaNumerator",
        {
          "int": "6"
        },
        {
          "int": "700000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "fullYearMinApplied",
      "op": "logic.lt",
      "args": [
        "$n.fullYearFormulaCents",
        "$n.minAnnualCents"
      ]
    },
    {
      "id": "fullYearGrossCents",
      "op": "math.max",
      "args": [
        "$n.fullYearFormulaCents",
        "$n.minAnnualCents"
      ]
    },
    {
      "id": "fullYearOwnContribCents",
      "op": "math.mul",
      "args": [
        "$in.ownContribMonthly",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "fullYearNetRaw",
      "op": "math.sub",
      "args": [
        "$n.fullYearGrossCents",
        "$n.fullYearOwnContribCents"
      ]
    },
    {
      "id": "fullYearNetCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.fullYearNetRaw"
      ]
    },
    {
      "id": "monthlyNetCents",
      "op": "math.divRound",
      "args": [
        "$n.fullYearNetCents",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveDays",
      "op": "math.min",
      "args": [
        "$in.daysAvailable",
        "$n.daysInYear"
      ]
    },
    {
      "id": "isProRata",
      "op": "logic.lt",
      "args": [
        "$n.effectiveDays",
        "$n.daysInYear"
      ]
    },
    {
      "id": "proRataFormulaCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.fullYearFormulaCents",
        "$n.effectiveDays",
        "$n.daysInYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "proRataMinCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.minAnnualCents",
        "$n.effectiveDays",
        "$n.daysInYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "periodMinApplied",
      "op": "logic.lt",
      "args": [
        "$n.proRataFormulaCents",
        "$n.proRataMinCents"
      ]
    },
    {
      "id": "periodGrossCents",
      "op": "math.max",
      "args": [
        "$n.proRataFormulaCents",
        "$n.proRataMinCents"
      ]
    },
    {
      "id": "periodOwnContribCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.fullYearOwnContribCents",
        "$n.effectiveDays",
        "$n.daysInYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "periodNetRaw",
      "op": "math.sub",
      "args": [
        "$n.periodGrossCents",
        "$n.periodOwnContribCents"
      ]
    },
    {
      "id": "periodNetCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.periodNetRaw"
      ]
    },
    {
      "id": "estAnnualTaxCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.periodNetCents",
        "$in.marginalRatePct",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "estFullYearTaxCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.fullYearNetCents",
        "$in.marginalRatePct",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "estMonthlyTaxCents",
      "op": "math.divRound",
      "args": [
        "$n.estFullYearTaxCents",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "otherCo2Diff",
      "op": "math.sub",
      "args": [
        "$n.effectiveCo2",
        "$n.otherRefCo2"
      ]
    },
    {
      "id": "otherRawIceCo2Tenths",
      "op": "math.add",
      "args": [
        "$p.co2BaseTenths",
        "$n.otherCo2Diff"
      ]
    },
    {
      "id": "otherClampedIceCo2Tenths",
      "op": "round.clamp",
      "args": [
        "$n.otherRawIceCo2Tenths"
      ],
      "clampMin": "$p.co2MinTenths",
      "clampMax": "$p.co2MaxTenths"
    },
    {
      "id": "otherCo2Tenths",
      "op": "logic.if",
      "args": [
        "$n.isEv",
        "$p.co2MinTenths",
        "$n.otherClampedIceCo2Tenths"
      ]
    },
    {
      "id": "otherFormulaNumerator",
      "op": "math.mul",
      "args": [
        "$n.formulaBase",
        "$n.otherCo2Tenths"
      ]
    },
    {
      "id": "otherFormulaCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.otherFormulaNumerator",
        {
          "int": "6"
        },
        {
          "int": "700000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "otherFullYearGrossCents",
      "op": "math.max",
      "args": [
        "$n.otherFormulaCents",
        "$n.otherMinAnnualCents"
      ]
    },
    {
      "id": "otherFullYearNetRaw",
      "op": "math.sub",
      "args": [
        "$n.otherFullYearGrossCents",
        "$n.fullYearOwnContribCents"
      ]
    },
    {
      "id": "otherFullYearNetCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.otherFullYearNetRaw"
      ]
    },
    {
      "id": "deltaVsOtherYearCents",
      "op": "math.sub",
      "args": [
        "$n.fullYearNetCents",
        "$n.otherFullYearNetCents"
      ]
    },
    {
      "id": "otherMinusCurrentCents",
      "op": "math.sub",
      "args": [
        "$n.otherFullYearNetCents",
        "$n.fullYearNetCents"
      ]
    }
  ],
  "outputs": [
    {
      "id": "daysInYear",
      "ref": "$n.daysInYear",
      "type": "integer"
    },
    {
      "id": "effectiveDays",
      "ref": "$n.effectiveDays",
      "type": "integer"
    },
    {
      "id": "agePctNum",
      "ref": "$n.agePctNum",
      "type": "integer"
    },
    {
      "id": "refCo2",
      "ref": "$n.refCo2",
      "type": "integer"
    },
    {
      "id": "effectiveCo2",
      "ref": "$n.effectiveCo2",
      "type": "integer"
    },
    {
      "id": "co2Tenths",
      "ref": "$n.co2Tenths",
      "type": "integer"
    },
    {
      "id": "co2Clamped",
      "ref": "$n.co2Clamped",
      "type": "text"
    },
    {
      "id": "depreciatedCatalogCents",
      "ref": "$n.depreciatedCatalogCents",
      "type": "money"
    },
    {
      "id": "fullYearFormulaCents",
      "ref": "$n.fullYearFormulaCents",
      "type": "money"
    },
    {
      "id": "minAnnualCents",
      "ref": "$n.minAnnualCents",
      "type": "money"
    },
    {
      "id": "fullYearMinApplied",
      "ref": "$n.fullYearMinApplied",
      "type": "boolean"
    },
    {
      "id": "fullYearGrossCents",
      "ref": "$n.fullYearGrossCents",
      "type": "money"
    },
    {
      "id": "fullYearOwnContribCents",
      "ref": "$n.fullYearOwnContribCents",
      "type": "money"
    },
    {
      "id": "fullYearNetCents",
      "ref": "$n.fullYearNetCents",
      "type": "money"
    },
    {
      "id": "monthlyNetCents",
      "ref": "$n.monthlyNetCents",
      "type": "money"
    },
    {
      "id": "isProRata",
      "ref": "$n.isProRata",
      "type": "boolean"
    },
    {
      "id": "proRataMinCents",
      "ref": "$n.proRataMinCents",
      "type": "money"
    },
    {
      "id": "periodMinApplied",
      "ref": "$n.periodMinApplied",
      "type": "boolean"
    },
    {
      "id": "periodGrossCents",
      "ref": "$n.periodGrossCents",
      "type": "money"
    },
    {
      "id": "periodOwnContribCents",
      "ref": "$n.periodOwnContribCents",
      "type": "money"
    },
    {
      "id": "periodNetCents",
      "ref": "$n.periodNetCents",
      "type": "money"
    },
    {
      "id": "estAnnualTaxCents",
      "ref": "$n.estAnnualTaxCents",
      "type": "money"
    },
    {
      "id": "estMonthlyTaxCents",
      "ref": "$n.estMonthlyTaxCents",
      "type": "money"
    },
    {
      "id": "otherYear",
      "ref": "$n.otherYear",
      "type": "integer"
    },
    {
      "id": "otherFullYearNetCents",
      "ref": "$n.otherFullYearNetCents",
      "type": "money"
    },
    {
      "id": "deltaVsOtherYearCents",
      "ref": "$n.deltaVsOtherYearCents",
      "type": "money"
    },
    {
      "id": "otherMinusCurrentCents",
      "ref": "$n.otherMinusCurrentCents",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi",
        "refs": [
          "monthlyNetCents",
          "fullYearNetCents"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "calc",
      "result"
    ]
  },
  "privacy": {
    "storage": "local",
    "share": "allowlist",
    "shareFields": [
      "taxYear",
      "catalogValue",
      "fuelType",
      "co2GPerKm",
      "agePct",
      "ownContribMonthly",
      "daysAvailable",
      "marginalRatePct",
      "fakeHybrid"
    ],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "BE-ATN-CAR-SPOT-1",
      "BE-ATN-CAR-SPOT-2",
      "BE-ATN-CAR-SPOT-3",
      "BE-ATN-CAR-SPOT-4",
      "BE-ATN-CAR-SPOT-5",
      "BE-ATN-CAR-2025-EV-MIN",
      "BE-ATN-CAR-2025-PETROL-REF",
      "BE-ATN-CAR-2025-DIESEL-REF",
      "BE-ATN-CAR-CAP-18PCT",
      "BE-ATN-CAR-FAKE-HYBRID-ODD",
      "BE-ATN-CAR-AGE-FLOOR-70",
      "BE-ATN-CAR-OWN-CONTRIB-CLAMP",
      "BE-ATN-CAR-MARGINAL-ZERO",
      "BE-ATN-CAR-PRORATA-HALF",
      "BE-ATN-CAR-CATALOG-ZERO",
      "BE-ATN-CAR-CATALOG-MAX",
      "BE-ATN-CAR-PHEV-FLOOR-4PCT"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
