'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "tw-nhi-family",
  "revision": "1.2.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "TW",
    "jurisdiction": "Taiwan",
    "taxYear": "2026",
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "衛生福利部中央健康保險署（NHIA）— 2026（民國 115 年）全民健康保險一般保費 5.17%（受僱 30%／工會 60%／雇主 100%、投保級距 29,500–313,000、眷屬計費上限 3 口）與二代健保補充保費 2.11%（股利利息租金 20,000 起扣、兼職薪資 29,500 起扣、獎金逾投保薪資 4 倍、單次上限 1,000 萬元）",
    "officialUrl": "https://www.nhi.gov.tw/ch/np-2548-1.html",
    "checkedAt": "2027-01-01",
    "timeZone": "Asia/Taipei",
    "sources": [
      "衛生福利部中央健康保險署（NHIA）— 115 年（2026）全民健康保險保險費負擔金額表（費率 5.17%、受僱自付 30%／工會 60%／雇主 100%、第一級 29,500 元至最高級 313,000 元、眷屬最多計收 3 口）。",
      "衛生福利部中央健康保險署（NHIA）— 二代健保補充保險費費率 2.11%、起扣門檻（股利／利息／租金／執行業務 20,000 元、非所屬投保單位兼職薪資 29,500 元、高額獎金超過當月投保金額 4 倍）與單次計費上限 1,000 萬元。"
    ],
    "exclusions": [
      "本工具採整數新台幣（BigInt TWD）與 HALF_UP 四捨五入試算單一投保人與眷屬一般保費及單筆二代健保補充保費，不含第六類地區人口（公所加保 826 元）補助、中低收入戶減免及跨年度累計獎金明細。"
    ],
    "assumptions": [
      "投保金額輸入須落在 2026（115 年）法定健保投保金額區間 NT$29,500 至 NT$313,000 之間，依健保法規定每人月費四捨五入至整數元後再乘以計費口數。",
      "依附眷屬第 4 口起依法免繳健保費（計費口數上限為本人＋3 眷口＝4 口）；單次補充保費計費基數上限為 NT$10,000,000（最高單筆保費 NT$211,000）。"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "tw-nhia-family-supp-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "tw2026"
    }
  ],
  "format": {
    "currency": "TWD",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "insuredSalaryTierTwd",
      "type": "money",
      "min": "29500",
      "max": "313000",
      "default": "45800",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "insuredStatus",
      "type": "enum",
      "options": [
        "employee",
        "union",
        "employer"
      ],
      "default": "employee",
      "privacy": "private",
      "required": true
    },
    {
      "id": "dependentsCount",
      "type": "integer",
      "min": "0",
      "max": "10",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "suppIncomeType",
      "type": "enum",
      "options": [
        "general_20k",
        "parttime_29500",
        "bonus_4x"
      ],
      "default": "general_20k",
      "privacy": "private",
      "required": true
    },
    {
      "id": "supplementaryIncomeTwd",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "tw2026": {
      "zero": "0",
      "one": "1",
      "four": "4",
      "twelve": "12",
      "maxPaidDeps": "3",
      "rateDen": "100000",
      "empRateNum": "1551",
      "unionRateNum": "3102",
      "employerRateNum": "5170",
      "suppRateNum": "211",
      "suppRateDen": "10000",
      "suppGeneralThreshold": "20000",
      "suppParttimeThreshold": "29500",
      "suppBaseCap": "10000000"
    }
  },
  "nodes": [
    {
      "id": "zero",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "isUnion",
      "op": "logic.eq",
      "args": [
        "$in.insuredStatus",
        {
          "literal": "union"
        }
      ]
    },
    {
      "id": "isEmployer",
      "op": "logic.eq",
      "args": [
        "$in.insuredStatus",
        {
          "literal": "employer"
        }
      ]
    },
    {
      "id": "rateNumUnionOrEmp",
      "op": "logic.if",
      "args": [
        "$n.isUnion",
        "$p.unionRateNum",
        "$p.empRateNum"
      ]
    },
    {
      "id": "effectiveRateNum",
      "op": "logic.if",
      "args": [
        "$n.isEmployer",
        "$p.employerRateNum",
        "$n.rateNumUnionOrEmp"
      ]
    },
    {
      "id": "selfMonthlyTwd",
      "op": "math.mulDivRound",
      "rounding": "HALF_UP",
      "args": [
        "$in.insuredSalaryTierTwd",
        "$n.effectiveRateNum",
        "$p.rateDen"
      ]
    },
    {
      "id": "billedDependents",
      "op": "math.min",
      "args": [
        "$p.maxPaidDeps",
        "$in.dependentsCount"
      ]
    },
    {
      "id": "freeDependentsRaw",
      "op": "math.sub",
      "args": [
        "$in.dependentsCount",
        "$p.maxPaidDeps"
      ]
    },
    {
      "id": "freeDependents",
      "op": "math.max",
      "args": [
        "$n.zero",
        "$n.freeDependentsRaw"
      ]
    },
    {
      "id": "billedHeadcount",
      "op": "math.add",
      "args": [
        "$p.one",
        "$n.billedDependents"
      ]
    },
    {
      "id": "totalMonthlyTwd",
      "op": "math.mul",
      "args": [
        "$n.selfMonthlyTwd",
        "$n.billedHeadcount"
      ]
    },
    {
      "id": "annualGeneralTwd",
      "op": "math.mul",
      "args": [
        "$n.totalMonthlyTwd",
        "$p.twelve"
      ]
    },
    {
      "id": "freeDepSavingsMonthlyTwd",
      "op": "math.mul",
      "args": [
        "$n.selfMonthlyTwd",
        "$n.freeDependents"
      ]
    },
    {
      "id": "isParttime",
      "op": "logic.eq",
      "args": [
        "$in.suppIncomeType",
        {
          "literal": "parttime_29500"
        }
      ]
    },
    {
      "id": "isBonus4x",
      "op": "logic.eq",
      "args": [
        "$in.suppIncomeType",
        {
          "literal": "bonus_4x"
        }
      ]
    },
    {
      "id": "bonusThresholdTwd",
      "op": "math.mul",
      "args": [
        "$in.insuredSalaryTierTwd",
        "$p.four"
      ]
    },
    {
      "id": "suppThresholdPartOrGen",
      "op": "logic.if",
      "args": [
        "$n.isParttime",
        "$p.suppParttimeThreshold",
        "$p.suppGeneralThreshold"
      ]
    },
    {
      "id": "suppThresholdRaw",
      "op": "logic.if",
      "args": [
        "$n.isBonus4x",
        "$n.bonusThresholdTwd",
        "$n.suppThresholdPartOrGen"
      ]
    },
    {
      "id": "suppThresholdTwd",
      "op": "math.add",
      "args": [
        "$n.suppThresholdRaw",
        "$n.zero"
      ]
    },
    {
      "id": "meetsNonBonusThreshold",
      "op": "logic.gte",
      "args": [
        "$in.supplementaryIncomeTwd",
        "$n.suppThresholdPartOrGen"
      ]
    },
    {
      "id": "nonBonusRawBase",
      "op": "logic.if",
      "args": [
        "$n.meetsNonBonusThreshold",
        "$in.supplementaryIncomeTwd",
        "$n.zero"
      ]
    },
    {
      "id": "bonusExcessRaw",
      "op": "math.sub",
      "args": [
        "$in.supplementaryIncomeTwd",
        "$n.bonusThresholdTwd"
      ]
    },
    {
      "id": "bonusRawBase",
      "op": "math.max",
      "args": [
        "$n.zero",
        "$n.bonusExcessRaw"
      ]
    },
    {
      "id": "suppRawBaseTwd",
      "op": "logic.if",
      "args": [
        "$n.isBonus4x",
        "$n.bonusRawBase",
        "$n.nonBonusRawBase"
      ]
    },
    {
      "id": "suppTaxableBaseTwd",
      "op": "math.min",
      "args": [
        "$p.suppBaseCap",
        "$n.suppRawBaseTwd"
      ]
    },
    {
      "id": "suppPremiumTwd",
      "op": "math.mulDivRound",
      "rounding": "HALF_UP",
      "args": [
        "$n.suppTaxableBaseTwd",
        "$p.suppRateNum",
        "$p.suppRateDen"
      ]
    },
    {
      "id": "combinedAnnualTwd",
      "op": "math.add",
      "args": [
        "$n.annualGeneralTwd",
        "$n.suppPremiumTwd"
      ]
    },
    {
      "id": "isSuppCapped",
      "op": "logic.gt",
      "args": [
        "$n.suppRawBaseTwd",
        "$p.suppBaseCap"
      ]
    },
    {
      "id": "hasSuppPremium",
      "op": "logic.gt",
      "args": [
        "$n.suppPremiumTwd",
        "$n.zero"
      ]
    },
    {
      "id": "isDepCapped",
      "op": "logic.gt",
      "args": [
        "$n.freeDependents",
        "$n.zero"
      ]
    },
    {
      "id": "statusNoSupp",
      "op": "logic.if",
      "args": [
        "$n.isDepCapped",
        {
          "literal": "DEP_CAPPED"
        },
        {
          "literal": "STANDARD"
        }
      ]
    },
    {
      "id": "statusWithSupp",
      "op": "logic.if",
      "args": [
        "$n.isDepCapped",
        {
          "literal": "DEP_CAPPED_AND_SUPP"
        },
        {
          "literal": "SUPP_TRIGGERED"
        }
      ]
    },
    {
      "id": "statusNotMaxCap",
      "op": "logic.if",
      "args": [
        "$n.hasSuppPremium",
        "$n.statusWithSupp",
        "$n.statusNoSupp"
      ]
    },
    {
      "id": "statusCode",
      "op": "logic.if",
      "args": [
        "$n.isSuppCapped",
        {
          "literal": "SUPP_CAPPED_10M"
        },
        "$n.statusNotMaxCap"
      ]
    }
  ],
  "outputs": [
    {
      "id": "selfMonthlyTwd",
      "ref": "$n.selfMonthlyTwd",
      "type": "money",
      "primary": false
    },
    {
      "id": "billedDependents",
      "ref": "$n.billedDependents",
      "type": "integer",
      "primary": false
    },
    {
      "id": "freeDependents",
      "ref": "$n.freeDependents",
      "type": "integer",
      "primary": false
    },
    {
      "id": "billedHeadcount",
      "ref": "$n.billedHeadcount",
      "type": "integer",
      "primary": false
    },
    {
      "id": "totalMonthlyTwd",
      "ref": "$n.totalMonthlyTwd",
      "type": "money",
      "primary": true
    },
    {
      "id": "annualGeneralTwd",
      "ref": "$n.annualGeneralTwd",
      "type": "money",
      "primary": false
    },
    {
      "id": "freeDepSavingsMonthlyTwd",
      "ref": "$n.freeDepSavingsMonthlyTwd",
      "type": "money",
      "primary": false
    },
    {
      "id": "suppThresholdTwd",
      "ref": "$n.suppThresholdTwd",
      "type": "money",
      "primary": false
    },
    {
      "id": "suppTaxableBaseTwd",
      "ref": "$n.suppTaxableBaseTwd",
      "type": "money",
      "primary": false
    },
    {
      "id": "suppPremiumTwd",
      "ref": "$n.suppPremiumTwd",
      "type": "money",
      "primary": false
    },
    {
      "id": "combinedAnnualTwd",
      "ref": "$n.combinedAnnualTwd",
      "type": "money",
      "primary": false
    },
    {
      "id": "statusCode",
      "ref": "$n.statusCode",
      "type": "text",
      "primary": false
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
        "type": "kpi"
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
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
