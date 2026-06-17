// Industry presets + default input builder.
// Numbers are PENCIL (assumptions) until pilot data lands — every default here
// is meant to be dragged in the UI. Discount-curve defaults are my proposed
// PLAN §12.2 starting point (customer benefit $ = merchant menu cost per visit).

import type { Industry, ModelInputs } from "./types";

export interface IndustryPreset {
  id: Industry;
  label: string;
  avgCheck: number; // 客均消费 $
  takeCurve: number[]; // 抽成% — first高, revisit低 (前高后低)
  discountCurve: number[]; // 优惠 $ per visit (menu cost)
  cogsPct: number; // 成本占消费额%
  revisitsPerCustomer: number; // window-typical avg revisits
  firstAccount: string; // 第一性的账 — one-line narrative
}

export const INDUSTRY_PRESETS: Record<Industry, IndustryPreset> = {
  coffee: {
    id: "coffee",
    label: "咖啡 / 烘焙",
    avgCheck: 15,
    takeCurve: [0.3, 0.1],
    discountCurve: [7, 3, 1.5, 1],
    cogsPct: 0.35,
    revisitsPerCustomer: 2.5,
    firstAccount: "首单大概率不赚，靠回访转正",
  },
  restaurant: {
    id: "restaurant",
    label: "餐厅 / 酒吧",
    avgCheck: 45,
    takeCurve: [0.3, 0.1],
    discountCurve: [18, 6, 4, 3],
    cogsPct: 0.32,
    revisitsPerCustomer: 1.8,
    firstAccount: "首单可近打平",
  },
  beauty: {
    id: "beauty",
    label: "美甲 / 美发 / 美容",
    avgCheck: 80,
    takeCurve: [0.3, 0.1],
    discountCurve: [30, 10, 6, 5],
    cogsPct: 0.15,
    revisitsPerCustomer: 1.2,
    firstAccount: "首单就赚，回头全是利润",
  },
  fitness: {
    id: "fitness",
    label: "健身 / 体验课",
    avgCheck: 120,
    takeCurve: [0.3, 0.1],
    discountCurve: [40, 10, 5, 5],
    cogsPct: 0.2,
    revisitsPerCustomer: 0.8,
    firstAccount: "一张卡 = 数月收入",
  },
};

/** Shared demand / pricing / cost defaults, tuned to ~24 new customers/month
 *  (matches the BUSINESS-MODEL §1 single-store magnitude). */
export function makeDefaultInputs(industry: Industry): ModelInputs {
  const p = INDUSTRY_PRESETS[industry];
  return {
    // A — demand funnel → ~24 first visits
    creators: 3,
    postsPerCreator: 2,
    reachPerPost: 2000,
    claimRate: 0.02, // 2% of reached claim a pass
    claimToFirstVisit: 0.1, // 10% of claimers make a first visit in window
    viralMultiplier: 1,
    lockedNewCustomers: null,

    // B — pricing
    avgCheck: p.avgCheck,
    takeCurve: [...p.takeCurve],
    discountCurve: [...p.discountCurve],
    poolSplitCreatorFirst: 0.7, // PLAN §2.3 default pool split creator 70 / Hibi 30
    poolSplitCreatorRevisit: 0.7,
    passWindowDays: 90,

    // C — honest gears
    revisitsPerCustomer: p.revisitsPerCustomer,
    incFirst: 0.85, // 首次进门增量性
    incRevisit: 0.45, // 回访增量性 (lower — includes regulars who'd return anyway)

    // D — budget & cost
    budgetCap: null,
    cogsPct: p.cogsPct,
    feePct: 0.029, // Stripe ~2.9%
    feeFixed: 0.3, // Stripe ~$0.30/transaction
    feeMode: "per-transaction",

    maxVisitIndex: 24,
  };
}
