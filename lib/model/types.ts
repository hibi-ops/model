// Hibi value model — engine types.
// Commission basis (LOCKED 2026-06-16): percentage of customer spend,
// front-high-back-low, blended take must land in [10%, 30%]. See PLAN §2.

export type Industry = "coffee" | "restaurant" | "beauty" | "fitness";

export type FeeMode = "per-transaction" | "monthly-rollup";

export interface ModelInputs {
  // A — demand drivers (funnel that produces N_new first visits)
  creators: number;
  postsPerCreator: number;
  reachPerPost: number;
  claimRate: number; // 领证率 0..1
  claimToFirstVisit: number; // 领证→首次进门 0..1
  viralMultiplier: number; // §6 spike multiplier, default 1
  lockedNewCustomers?: number | null; // if set, overrides the funnel (反推)

  // B — pricing
  avgCheck: number; // 客均消费 $
  takeCurve: number[]; // 抽成% per visit index — [first, revisit, ...], front-high-back-low
  discountCurve: number[]; // 优惠 $ per visit index (menu cost = customer benefit)
  poolSplitCreatorFirst: number; // creator share of FIRST-visit commission 0..1
  poolSplitCreatorRevisit: number; // creator share of REVISIT commission 0..1
  passWindowDays: number; // 通行证窗口 (context; bounds practical revisits)

  // C — honest gears (each is an explicit assumption, can be zeroed)
  revisitsPerCustomer: number; // 窗口内人均回访 (avg) — the largest assumption
  incFirst: number; // 首次进门增量性 0..1 (default ~0.85)
  incRevisit: number; // 回访增量性 0..1 (default ~0.45)

  // D — budget & cost
  budgetCap?: number | null; // 预算上限 $ — caps new passes when exhausted
  cogsPct: number; // 成本占消费额% (enters the ledger)
  feePct: number; // payment fee % (Stripe ~2.9%)
  feeFixed: number; // payment fee fixed $/transaction (Stripe ~$0.30)
  feeMode: FeeMode; // per-transaction vs monthly-rollup (§2.7 tradeoff)

  maxVisitIndex?: number; // truncate the geometric series (default 24)
}

export interface VisitRow {
  visit: number; // 1-based visit index
  customers: number; // expected customers reaching this visit
  spend: number; // per-customer spend
  takePct: number; // commission take % at this visit
  commission: number; // total commission $ at this index
  discountCost: number; // total menu-cost $ at this index
  paymentFee: number; // total payment fee $ at this index
  merchantCost: number; // commission + discount + fee
  gmv: number; // customer spend Hibi touched at this index
  cogs: number; // merchant cost of goods for that revenue
  creatorRevenue: number; // creator's share of commission
  hibiRevenue: number; // Hibi's share of commission
  perCustomerNet: number; // single-customer net contribution at this visit
  cumPerCustomerNet: number; // cumulative per-customer net through this visit
  perCustomerNetIncremental: number; // net counting only the incremental (truly-new) share of margin
  cumPerCustomerNetIncremental: number; // cumulative incremental-only net through this visit
}

export interface ModelResult {
  newCustomers: number; // N_new actually served (after budget cap)
  rows: VisitRow[];

  // merchant
  merchantTotalCost: number; // total outlay: commission + discount + fee
  gmv: number; // total customer spend Hibi touched
  incrementalGmv: number; // GMV weighted by incrementality
  costPerIncrementalCustomer: number; // 每位增量新客成本
  dollarReturn: number; // 每 $1 带回 $X (incremental GMV / merchant cost)
  grossMarginTotal: number; // gmv * (1 - cogs)
  grossMarginIncremental: number; // incrementalGmv * (1 - cogs)
  netTotal: number; // grossMarginTotal - merchantTotalCost
  netIncremental: number; // grossMarginIncremental - merchantTotalCost (the honest one)
  breakevenVisit: number | null; // first visit index where cum per-customer net >= 0
  breakevenVisitIncremental: number | null; // breakeven counting only incremental margin
  firstCostPerNew: number; // visit-1 all-in acquisition cost (commission + offer + fee)
  effectiveRevisits: number; // avg revisits actually realised inside the window (≤ the slider's value)

  // creator
  creatorRevenue: number; // first + revisit long tail (what the creator is actually paid)
  creatorRevenueIncremental: number; // the share driven by truly-new visits (honesty caveat)
  creatorRevenuePerNewCustomer: number;

  // Hibi
  hibiRevenue: number; // Hibi's share of the commission pool
  totalCommission: number;
  blendedTakePct: number; // totalCommission / gmv — must be in [0.10, 0.30]

  // budget
  budgetUsed: number;
  budgetCapped: boolean;
}
