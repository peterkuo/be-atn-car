# LAW-SPEC: Belgium 2026 Company Car Benefit-in-Kind (VAA / ATN) (`be-atn-car`)

## 1. Metadata & Effective Window
- **App Slug**: `be-atn-car`
- **Jurisdiction**: Belgium (BE — FOD Financiën / SPF Finances)
- **Statute / Scheme**: WIB 92 Art. 36 § 2 & Royal Decree 17 Dec 2025 — 2026 CO2 Reference Emissions (Petrol 70 g/km, Diesel 58 g/km, EV 4% Floor), Age Depreciation (-6%/yr to 70%), 6/7 Factor, & €1,690 Annual Minimum
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | FOD Financiën / SPF Finances (Belgium) | Voordeel van Alle Aard (VAA / ATN) Bedrijfswagens 2026 — Referentie-CO2 (Benzine 70 g/km, Diesel 58 g/km) & Minimum €1.690 | https://financien.belgium.be/nl/ondernemingen/personeel_en_loon/voordelen_van_alle_aard/bedrijfswagens |
| S2 | FOD Financiën / SPF Finances (Belgium) | Koninklijk Besluit 17 december 2025 — CO2-Percentage (4%–18%) & Ouderdomscorrectie (-6% per jaar tot 70%) | https://financien.belgium.be/fr/entreprises/personnel_et_remuneration/avantages_de_toute_nature/voitures_de_societe |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `catalogValueEur` | number | `> 0` | `40000` | Official Belgian catalog value including options and actual VAT (before discounts) in EUR. |
| `fuelType` | enum | `ev` \| `petrol` \| `diesel` | `petrol` | `ev` -> fixed `4.0%`; `petrol` (incl. LPG/CNG) ref = `70 g/km`; `diesel` ref = `58 g/km`. |
| `co2GPerKm` | number | `>= 0` | `70` | Official CO2 emission in g/km (`0` for EV). |
| `vehicleAgeYears` | integer | `0..10` | `0` | Completed years since first registration (`0` = 100%, `1` = 94%, `2` = 88%, `3` = 82%, `4` = 76%, `>=5` = 70%). |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **2026 Reference CO2**: Petrol **`70 g/km`**, Diesel **`58 g/km`**.
2. **CO2 Percentage**: `ev` = **`4.0%`**; ICE = `clamp(5.5 + (co2GPerKm - refCo2) * 0.1, 4.0, 18.0)`.
3. **Age Depreciation**: `max(0.70, 1 - 0.06 * vehicleAgeYears)`.
4. **2026 Minimum Annual VAA/ATN**: **`€1,690.00`**.

### 3.3 Exact Calculation Algorithm
```text
co2Pct = (fuelType == 'ev') ? 4.0 : clamp(5.5 + (co2GPerKm - (fuelType == 'diesel' ? 58 : 70)) * 0.1, 4.0, 18.0)
ageFactor = max(0.70, 1 - 0.06 * vehicleAgeYears)
rawAnnualVaa = catalogValueEur * ageFactor * (co2Pct / 100) * (6 / 7)
annualVaaEur = round2(max(1690.00, rawAnnualVaa))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (EV 0 g/km, €50,000, new -> 50,000 × 4% × 6/7 = €1,714.29/yr)**: `catalogValueEur=50000, fuelType=ev, co2GPerKm=0, vehicleAgeYears=0, annualVaaEur=1714.29` (S1).
2. **Case 2 (EV 0 g/km, €40,000, new -> raw €1,371.43 < €1,690 -> 2026 floor €1,690.00/yr)**: `catalogValueEur=40000, fuelType=ev, co2GPerKm=0, vehicleAgeYears=0, annualVaaEur=1690` (S1).
3. **Case 3 (Petrol 70 g/km exact 2026 ref -> 5.5%, €40,000, new -> €1,885.71/yr)**: `catalogValueEur=40000, fuelType=petrol, co2GPerKm=70, vehicleAgeYears=0, annualVaaEur=1885.71` (S1).
4. **Case 4 (Diesel 108 g/km -> 5.5% + 5.0% = 10.5%, €40,000, new -> €3,600.00/yr)**: `catalogValueEur=40000, fuelType=diesel, co2GPerKm=108, vehicleAgeYears=0, annualVaaEur=3600` (S1).
5. **Case 5 (Diesel 108 g/km, €40,000, 3 yrs old -> 82% age factor -> €2,952.00/yr)**: `catalogValueEur=40000, fuelType=diesel, co2GPerKm=108, vehicleAgeYears=3, annualVaaEur=2952` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Belgium 2026 VAA/ATN company car rules (petrol 70 g/km, diesel 58 g/km, EV 4%, €1,690 min, -6%/yr age factor) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | R0 read-only runtime audit confirmed MATCH across all 5 spot checks (calc.js and app.js default to 2026 petrol 70 / diesel 58, min €1,690, EV 4%); upgraded to R0-VERIFIED. | S1, S2 |
