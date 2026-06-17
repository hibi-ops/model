// Fraud / risk control (CANONICAL §9, BUSINESS-MODEL W3). Fake first-visit
// scans are cheap to attempt, so first-visit payouts wait 72h (T+3) for review +
// manual checks + per-store daily caps catch most. Revisit fraud is structurally
// near-zero: redeeming a revisit needs a real purchase first, so faking one costs
// more than the tiny revisit fee it pays — instant payout is safe there.

export interface FraudResult {
  attempts: number; // fake first-visit attempts
  caught: number; // stopped by T+3 review / caps
  leaked: number; // paid out wrongly
  firstPayout: number; // merchant cost of one (fake) first visit
  leakedCost: number; // money lost to leaked fraud
  naiveCost: number; // what would leak with no controls (all attempts paid)
  saved: number; // naiveCost - leakedCost
  leakageRate: number; // leakedCost as a share of total spend
}

export function projectFraud(
  newCustomers: number,
  firstMerchantCost: number,
  merchantTotalCost: number,
  fraudRate: number,
  catchRate: number,
): FraudResult {
  const attempts = newCustomers * Math.max(0, fraudRate);
  const caught = attempts * Math.min(1, Math.max(0, catchRate));
  const leaked = attempts - caught;
  const firstPayout = newCustomers > 0 ? firstMerchantCost / newCustomers : 0;
  const leakedCost = leaked * firstPayout;
  const naiveCost = attempts * firstPayout;
  return {
    attempts,
    caught,
    leaked,
    firstPayout,
    leakedCost,
    naiveCost,
    saved: naiveCost - leakedCost,
    leakageRate: merchantTotalCost > 0 ? leakedCost / merchantTotalCost : 0,
  };
}
