// Hibi value model — pure economic engine.
// No side effects, no I/O. Everything the UI shows derives from computeModel().
//
// Commission basis: take%(n) × spend(n), front-high-back-low.
// Revisits are spread across visit indices by a geometric retention curve
// derived from a single "avg revisits per customer" gear, so one honest
// slider drives the whole per-visit distribution.

import type { ModelInputs, ModelResult, VisitRow } from "./types";

/** Read a decaying curve at index i, holding the last value as steady state. */
export function curveAt(curve: number[], i: number): number {
  if (curve.length === 0) return 0;
  return curve[Math.min(i, curve.length - 1)];
}

/** Resolve N_new from the funnel, unless an explicit count is locked in. */
export function resolveNewCustomers(input: ModelInputs): number {
  if (input.lockedNewCustomers != null)
    return Math.max(0, input.lockedNewCustomers);
  return (
    input.creators *
    input.postsPerCreator *
    input.reachPerPost *
    input.claimRate *
    input.claimToFirstVisit *
    input.viralMultiplier
  );
}

/**
 * Per-visit retention probability r such that the expected number of revisits
 * per customer equals `avgRevisits`:  sum_{k>=1} r^k = r/(1-r) = avgRevisits.
 */
export function retentionFromAvgRevisits(avgRevisits: number): number {
  const a = Math.max(0, avgRevisits);
  return a / (1 + a);
}

export function computeModel(input: ModelInputs): ModelResult {
  const maxV = input.maxVisitIndex ?? 24;
  const r = retentionFromAvgRevisits(input.revisitsPerCustomer);

  let nNew = resolveNewCustomers(input);

  // Budget cap: budget only constrains issuing NEW passes. The first-visit
  // merchant cost per new customer is what burns the budget down.
  const firstComm = curveAt(input.takeCurve, 0) * input.avgCheck;
  const firstFee = input.feePct * firstComm + input.feeFixed;
  const firstCostPerNew =
    firstComm + curveAt(input.discountCurve, 0) + firstFee; // visit-1 all-in acquisition cost
  let budgetCapped = false;
  if (input.budgetCap != null && firstCostPerNew > 0) {
    const maxNew = input.budgetCap / firstCostPerNew;
    if (nNew > maxNew) {
      nNew = maxNew;
      budgetCapped = true;
    }
  }

  const rows: VisitRow[] = [];
  let cumPerCust = 0;
  let cumPerCustIncr = 0;
  let totalCommission = 0;
  let gmv = 0;
  let incGmv = 0;
  let merchantTotalCost = 0;
  let creatorRevenue = 0;
  let creatorRevenueIncremental = 0;
  let hibiRevenue = 0;
  let effectiveRevisits = 0;
  let breakevenVisit: number | null = null;
  let breakevenVisitIncremental: number | null = null;

  for (let k = 1; k <= maxV; k++) {
    const customers = nNew * Math.pow(r, k - 1);
    if (k > 1 && customers < 0.01) break;

    const spend = input.avgCheck;
    const takePct = curveAt(input.takeCurve, k - 1);
    const commPerCust = takePct * spend;
    const discPerCust = curveAt(input.discountCurve, k - 1);

    // Payment fee is on the commission transfer (Stripe Connect), not on the
    // customer's full spend — Hibi never touches POS revenue. Monthly rollup
    // charges the fixed fee once per customer instead of once per visit.
    const fixedThisVisit =
      input.feeMode === "monthly-rollup"
        ? k === 1
          ? input.feeFixed
          : 0
        : input.feeFixed;
    const feePerCust = input.feePct * commPerCust + fixedThisVisit;

    const commission = commPerCust * customers;
    const discountCost = discPerCust * customers;
    const paymentFee = feePerCust * customers;
    const merchantCost = commission + discountCost + paymentFee;
    const rowGmv = spend * customers;
    const cogs = input.cogsPct * spend * customers;

    const split =
      k === 1 ? input.poolSplitCreatorFirst : input.poolSplitCreatorRevisit;
    const creatorRev = commission * split;
    const hibiRev = commission * (1 - split);

    // Incrementality at this visit: the share of these customers who would NOT
    // have come without Hibi. Used to show an honest "driven by you" view next
    // to the full one — costs are still paid in full, only the margin is weighted.
    const incK = k === 1 ? input.incFirst : input.incRevisit;

    // Single-customer net contribution (drives the breakeven point).
    const perCustNet =
      spend * (1 - input.cogsPct) - commPerCust - discPerCust - feePerCust;
    cumPerCust += perCustNet;
    if (breakevenVisit == null && cumPerCust >= 0) breakevenVisit = k;

    // Same net, but only the incremental slice of gross margin counts.
    const perCustNetIncr =
      spend * (1 - input.cogsPct) * incK -
      commPerCust -
      discPerCust -
      feePerCust;
    cumPerCustIncr += perCustNetIncr;
    if (breakevenVisitIncremental == null && cumPerCustIncr >= 0)
      breakevenVisitIncremental = k;

    rows.push({
      visit: k,
      customers,
      spend,
      takePct,
      commission,
      discountCost,
      paymentFee,
      merchantCost,
      gmv: rowGmv,
      cogs,
      creatorRevenue: creatorRev,
      hibiRevenue: hibiRev,
      perCustomerNet: perCustNet,
      cumPerCustomerNet: cumPerCust,
      perCustomerNetIncremental: perCustNetIncr,
      cumPerCustomerNetIncremental: cumPerCustIncr,
    });

    totalCommission += commission;
    gmv += rowGmv;
    incGmv += rowGmv * incK;
    merchantTotalCost += merchantCost;
    creatorRevenue += creatorRev;
    creatorRevenueIncremental += creatorRev * incK;
    hibiRevenue += hibiRev;
    if (k > 1) effectiveRevisits += Math.pow(r, k - 1);
  }

  const incNewCustomers = nNew * input.incFirst;
  const grossMarginTotal = gmv * (1 - input.cogsPct);
  const grossMarginIncremental = incGmv * (1 - input.cogsPct);

  return {
    newCustomers: nNew,
    rows,
    merchantTotalCost,
    gmv,
    incrementalGmv: incGmv,
    costPerIncrementalCustomer:
      incNewCustomers > 0 ? merchantTotalCost / incNewCustomers : 0,
    dollarReturn: merchantTotalCost > 0 ? incGmv / merchantTotalCost : 0,
    grossMarginTotal,
    grossMarginIncremental,
    netTotal: grossMarginTotal - merchantTotalCost,
    netIncremental: grossMarginIncremental - merchantTotalCost,
    breakevenVisit,
    breakevenVisitIncremental,
    firstCostPerNew,
    effectiveRevisits,
    creatorRevenue,
    creatorRevenueIncremental,
    creatorRevenuePerNewCustomer: nNew > 0 ? creatorRevenue / nNew : 0,
    hibiRevenue,
    totalCommission,
    blendedTakePct: gmv > 0 ? totalCommission / gmv : 0,
    budgetUsed: merchantTotalCost,
    budgetCapped,
  };
}

/**
 * Creator reality check (PLAN §3.2): how many confirmed in-store customers a
 * creator needs to reach a target monthly income, given this model's average
 * creator revenue per new customer (first visit + revisit long tail).
 */
export function creatorCustomersNeeded(
  result: ModelResult,
  targetMonthly: number,
): number {
  const per = result.creatorRevenuePerNewCustomer;
  if (per <= 0) return Infinity;
  return targetMonthly / per;
}
