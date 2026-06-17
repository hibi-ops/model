// Pass-window cashflow (PLAN §9 timeline). The merchant never pays a big bill
// upfront — money flows only as customers actually come. First visits land in
// week one; revisits trail off across the rest of the window.
import type { ModelResult } from "./types";

export interface FlowWeek {
  week: number;
  hibi: number; // Hibi revenue collected that week
  merchantCost: number; // what the merchant pays that week
  gmv: number; // customer spend that week
}

export function projectCashflow(
  result: ModelResult,
  windowDays: number,
): FlowWeek[] {
  const weeks = Math.max(2, Math.round(windowDays / 7));
  const out: FlowWeek[] = Array.from({ length: weeks }, (_, i) => ({
    week: i + 1,
    hibi: 0,
    merchantCost: 0,
    gmv: 0,
  }));

  // week 1 = the first visits (pass redemptions)
  const first = result.rows[0];
  if (first) {
    out[0].hibi += first.hibiRevenue;
    out[0].merchantCost += first.merchantCost;
    out[0].gmv += first.gmv;
  }

  // revisits spread across weeks 2..end with a gentle decay
  const tail = result.rows.slice(1);
  const revHibi = tail.reduce((a, r) => a + r.hibiRevenue, 0);
  const revCost = tail.reduce((a, r) => a + r.merchantCost, 0);
  const revGmv = tail.reduce((a, r) => a + r.gmv, 0);

  const decay = 0.82;
  const w: number[] = [];
  let wsum = 0;
  for (let i = 1; i < weeks; i++) {
    const x = Math.pow(decay, i - 1);
    w.push(x);
    wsum += x;
  }
  if (wsum > 0) {
    for (let i = 1; i < weeks; i++) {
      const frac = w[i - 1] / wsum;
      out[i].hibi += revHibi * frac;
      out[i].merchantCost += revCost * frac;
      out[i].gmv += revGmv * frac;
    }
  }
  return out;
}
