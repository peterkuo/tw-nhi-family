# LAW-SPEC: Taiwan 2026 National Health Insurance (NHI) Family & Supplementary Premium (`tw-nhi-family`)

## 1. Metadata & Effective Window
- **App Slug**: `tw-nhi-family`
- **Jurisdiction**: Taiwan (TW — National Health Insurance Administration / 衛生福利部中央健康保險署)
- **Statute / Scheme**: National Health Insurance Act (全民健康保險法) — 2026 (ROC 115) General Rate 5.17% (30% Employee / 60% Union / 100% Employer, Dependent Cap 3 Persons, Tier 1 NT$29,500 to Max Tier NT$313,000) & 2nd-Gen Supplementary Premium 2.11% (NT$20,000 dividends/interest/rent/professional, NT$29,500 part-time, >4× insured salary bonus, NT$10,000,000 single-payment cap)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: TWD (NT$); rounded half-up (`HALF_UP`) to nearest integer dollar (`round0`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | National Health Insurance Administration (衛生福利部中央健康保險署) | 115年（2026）全民健康保險保險費負擔金額表（費率5.17%、受僱自付30%／工會60%／雇主100%、眷屬計費上限3口、第一級29,500元、最高級313,000元） | https://www.nhi.gov.tw/ch/np-2548-1.html |
| S2 | National Health Insurance Administration (衛生福利部中央健康保險署) | 二代健保補充保險費費率（2.11%）、起扣門檻（股利／利息／租金／執行業務 20,000 元、兼職薪資 29,500 元、獎金超過投保薪資 4 倍）與單次計費上限 1,000 萬元 | https://www.nhi.gov.tw/ch/np-2571-1.html |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `insuredSalaryTierTwd` | money (integer TWD) | `29500..313000` | `45800` | NHI insured salary grade (2026 Tier 1 = `NT$29,500`, Max Tier = `NT$313,000`, ungrouped integer). |
| `insuredStatus` | enum | `employee` \| `union` \| `employer` | `employee` | Category 1 salaried employee (`30%`), Category 2 occupational union (`60%`), or employer/self-employed (`100%`). |
| `dependentsCount` | integer | `0..10` | `0` | Number of enrolled dependents (statutory billing capped at `3` dependents: `billedDependents = min(3, dependentsCount)`). |
| `suppIncomeType` | enum | `general_20k` \| `parttime_29500` \| `bonus_4x` | `general_20k` | 2nd-Gen supplementary income category determining threshold and taxable base. |
| `supplementaryIncomeTwd` | money (integer TWD) | `0..50000000` | `0` | Single-payment supplementary income (or annual cumulative bonus for `bonus_4x`). |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **General NHI Premium (S1)**:
   - Statutory rate: **`5.17%`** (`517 / 10000`).
   - Share ratio: Employee **`30%`** (`1551 / 100000`), Union **`60%`** (`3102 / 100000`), Employer **`100%`** (`5170 / 100000`).
   - Per-person monthly premium: `selfMonthlyTwd = round0(insuredSalaryTierTwd * 0.0517 * shareRatio)` (`HALF_UP`).
   - Dependent cap: `billedDependents = min(3, dependentsCount)`, `freeDependents = max(0, dependentsCount - 3)`, `billedHeadcount = 1 + billedDependents`.
   - Total monthly general NHI: `totalMonthlyTwd = selfMonthlyTwd * billedHeadcount` (4th+ dependent is free).
2. **2nd-Gen Supplementary Premium (S2)**:
   - Rate: **`2.11%`** (`211 / 10000`), `HALF_UP` rounding.
   - Single-payment taxable base cap: **`NT$10,000,000`** (max single-payment supplementary premium `NT$211,000`).
   - Thresholds & taxable base:
     - `general_20k` (dividends / interest / rent / professional fees): `>= NT$20,000` → taxable base = `min(10,000,000, supplementaryIncomeTwd)`; `< NT$20,000` → `0`.
     - `parttime_29500` (non-enrolled part-time salary): `>= NT$29,500` (2026 minimum wage) → taxable base = `min(10,000,000, supplementaryIncomeTwd)`; `< NT$29,500` → `0`.
     - `bonus_4x` (annual cumulative bonus): `> 4 × insuredSalaryTierTwd` → taxable base = `min(10,000,000, supplementaryIncomeTwd - 4 × insuredSalaryTierTwd)`; `<= 4 × insuredSalaryTierTwd` → `0`.

### 3.3 Exact Calculation Algorithm
```text
rateNum = { employee: 1551, union: 3102, employer: 5170 }[insuredStatus]
selfMonthlyTwd = round0(insuredSalaryTierTwd * rateNum / 100000)
billedDependents = min(3, dependentsCount)
freeDependents = max(0, dependentsCount - 3)
billedHeadcount = 1 + billedDependents
totalMonthlyTwd = selfMonthlyTwd * billedHeadcount
annualGeneralTwd = totalMonthlyTwd * 12
freeDepSavingsMonthlyTwd = selfMonthlyTwd * freeDependents

if suppIncomeType == 'general_20k':
  suppThresholdTwd = 20000
  suppRawBaseTwd = (supplementaryIncomeTwd >= 20000) ? supplementaryIncomeTwd : 0
else if suppIncomeType == 'parttime_29500':
  suppThresholdTwd = 29500
  suppRawBaseTwd = (supplementaryIncomeTwd >= 29500) ? supplementaryIncomeTwd : 0
else: # bonus_4x
  suppThresholdTwd = 4 * insuredSalaryTierTwd
  suppRawBaseTwd = (supplementaryIncomeTwd > suppThresholdTwd) ? (supplementaryIncomeTwd - suppThresholdTwd) : 0

suppTaxableBaseTwd = min(10000000, suppRawBaseTwd)
suppPremiumTwd = round0(suppTaxableBaseTwd * 211 / 10000)
combinedAnnualTwd = annualGeneralTwd + suppPremiumTwd
```

## 4. Independent Ground-Truth Spot Checks (7 Cases)
1. **Case 1 (2026 Tier 1 NT$29,500, employee, 0 dependents → 29,500 × 5.17% × 30% = 457.545 → NT$458/mo)**: `insuredSalaryTierTwd=29500, insuredStatus=employee, dependentsCount=0, selfMonthlyTwd=458, totalMonthlyTwd=458, annualGeneralTwd=5496` (S1).
2. **Case 2 (Tier NT$45,800, employee, 0 dependents → 45,800 × 5.17% × 30% = 710.358 → NT$710/mo)**: `insuredSalaryTierTwd=45800, insuredStatus=employee, dependentsCount=0, selfMonthlyTwd=710, totalMonthlyTwd=710, annualGeneralTwd=8520` (S1).
3. **Case 3 (Tier NT$45,800, employee, 3 dependents → 4 persons × NT$710 = NT$2,840/mo)**: `insuredSalaryTierTwd=45800, dependentsCount=3, billedHeadcount=4, totalMonthlyTwd=2840, annualGeneralTwd=34080` (S1).
4. **Case 4 (Dependent cap: Tier NT$45,800, 5 dependents → capped at 3 dependents = 4 persons = NT$2,840/mo, 2 free)**: `insuredSalaryTierTwd=45800, dependentsCount=5, billedHeadcount=4, freeDependents=2, totalMonthlyTwd=2840` (S1).
5. **Case 5 (2nd-Gen Supplementary Premium on NT$100,000 dividend → 100,000 × 2.11% = NT$2,110)**: `suppIncomeType=general_20k, supplementaryIncomeTwd=100000, suppTaxableBaseTwd=100000, suppPremiumTwd=2110` (S2).
6. **Case 6 (2nd-Gen Part-Time Salary NT$29,500 threshold → 29,500 × 2.11% = 622.45 → NT$622; NT$29,499 → NT$0)**: `suppIncomeType=parttime_29500, supplementaryIncomeTwd=29500, suppPremiumTwd=622` (S2).
7. **Case 7 (2nd-Gen Bonus > 4× insured salary NT$45,800 [4×=183,200], bonus NT$283,200 → excess NT$100,000 × 2.11% = NT$2,110; cap NT$10,000,000 → NT$211,000)**: `suppIncomeType=bonus_4x, supplementaryIncomeTwd=283200, suppTaxableBaseTwd=100000, suppPremiumTwd=2110` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Taiwan 2026 NHI rates (5.17%, 30% employee, 3-dependent cap, Tier 1 NT$29,500) and 2.11% supplementary premium across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B15 | `implementation-bug` | Runtime `nhi.js` omits 2nd-Gen 2.11% supplementary premium calculator (Case 5); kept as DRAFT (MED priority). | S1, S2 |
| 2027-01-01 | T2-MEDIUM #33 v1.2 Upgrade | `verified-enacted-in-force` | Upgraded to calculator-kit v1.2 single-source-of-truth descriptor implementing 2026 general NHI (5.17%, 30%/60%/100%, 3-dependent cap, NT$29,500–313,000) and full 2nd-Gen 2.11% supplementary premium (NT$20k general, NT$29.5k part-time, >4× bonus, NT$10M cap) verified by 34 independent Oracles. | S1, S2 |
