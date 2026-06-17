// Traditional-marketing benchmarks (PLAN §5 / §8). Every value carries a source
// and is adjustable in the UI. These power the "real funnel to cost-per-actual-
// visit" comparison — not unit-price comparison. The honest landing: traditional
// per-visit cost is not just higher, it is UNKNOWN (SMBs cannot measure store
// visits) and the same spend can return zero customers.

export interface Benchmark {
  key: string;
  label: string;
  value: number;
  unit: string;
  source: string;
  note?: string;
}

// 2026 ad-channel costs.
export const CHANNEL_BENCHMARKS: Benchmark[] = [
  {
    key: "ig_feed_cpc",
    label: "Instagram Feed CPC",
    value: 3.35,
    unit: "$/click",
    source: "2026 social ad benchmarks",
  },
  {
    key: "ig_feed_cpm",
    label: "Instagram Feed CPM",
    value: 7.68,
    unit: "$/1k",
    source: "2026 social ad benchmarks",
  },
  {
    key: "ig_stories_cpc",
    label: "Instagram Stories CPC",
    value: 1.83,
    unit: "$/click",
    source: "2026 social ad benchmarks",
  },
  {
    key: "ig_stories_cpm",
    label: "Instagram Stories CPM",
    value: 6.25,
    unit: "$/1k",
    source: "2026 social ad benchmarks",
  },
  {
    key: "meta_cpm",
    label: "Meta overall CPM",
    value: 14.19,
    unit: "$/1k",
    source: "2026 Meta benchmarks",
  },
  {
    key: "meta_cpc",
    label: "Meta overall CPC",
    value: 0.78,
    unit: "$/click",
    source: "2026 Meta benchmarks",
  },
  {
    key: "meta_cpa",
    label: "Meta overall CPA",
    value: 38,
    unit: "$/action",
    source: "2026 Meta benchmarks",
  },
  {
    key: "google_food_cpc",
    label: "Google Ads CPC (food & drink)",
    value: 2.05,
    unit: "$/click",
    source: "2026 Google Ads benchmarks",
  },
  {
    key: "google_avg_cpc",
    label: "Google Ads CPC (all)",
    value: 5.26,
    unit: "$/click",
    source: "2026 Google Ads benchmarks",
  },
  {
    key: "yelp_cpc",
    label: "Yelp CPC (avg)",
    value: 3.5,
    unit: "$/click",
    source: "Yelp Ads",
    note: "range $0.30–$40",
  },
];

// Click → in-store visit. SMB paid social lands far below the geo-targeting best
// case (E.Leclerc ~12% click→7-day visit). Default 3%, adjustable 1–12%.
export const CLICK_TO_VISIT = {
  default: 0.03,
  min: 0.01,
  max: 0.12,
  bestCaseSource: "E.Leclerc geo-targeted, click→7-day store visit (~12%)",
  note: "SMB paid social is well below the geo-targeted best case",
};

// Creator post pricing (per post).
export const CREATOR_PRICING = [
  {
    key: "nano",
    label: "Nano (1–10K)",
    low: 10,
    high: 100,
    note: "range up to $300",
    source: "2026 creator rate cards",
  },
  {
    key: "micro",
    label: "Micro (10–100K)",
    low: 200,
    high: 2500,
    source: "2026 creator rate cards",
  },
];

// Unit-economics reference points.
export const UNIT_ECON = {
  localCacLow: 15, // $/new customer
  localCacHigh: 50,
  ltvToCacFloor: 3, // LTV should be >= 3x CAC
  landingConversionLow: 0.0235,
  landingConversionHigh: 0.066,
  source: "2026 local F&B CAC / SaaS landing-page benchmarks",
};

// Groupon — the "pay-per-redemption" old answer Hibi inverts (PLAN §5.3).
export const GROUPON = {
  platformTake: 0.5, // ~50%
  discountLow: 0.4, // forced deep discount 40–90%
  discountHigh: 0.9,
  repeatRate: 0.21, // ~20–22% return
  spendOverValue: 0.36, // ~36% spend more than voucher value
  cupcakeCaseFrom: 2, // earned $2/order ...
  cupcakeCaseTo: -7, // ... became -$7/order
  source: "Groupon merchant studies; cupcake case",
};
