// Traditional-marketing & Groupon comparison math (PLAN §5).
// Not unit-price comparison — the honest framing is cost per ACTUAL confirmed
// visit, plus two columns money can't buy traditionally: visibility and the
// "spend returns zero customers" tail risk.

import { CHANNEL_BENCHMARKS, GROUPON } from "./benchmarks";

export interface ChannelCost {
  key: string;
  label: string;
  cpc: number;
  visits: number; // estimated visits the budget buys
  costPerVisit: number; // cpc / clickToVisit — an ESTIMATE, SMBs can't measure it
  visible: boolean;
}

const cpc = (key: string): number =>
  CHANNEL_BENCHMARKS.find((b) => b.key === key)?.value ?? 0;

/** Given the same money the merchant spent on Hibi, what each ad channel buys. */
export function traditionalChannels(
  budget: number,
  clickToVisit: number,
): ChannelCost[] {
  const ctv = Math.max(0.001, clickToVisit);
  const mk = (key: string, label: string, c: number): ChannelCost => {
    const clicks = c > 0 ? budget / c : 0;
    return {
      key,
      label,
      cpc: c,
      visits: clicks * ctv,
      costPerVisit: c / ctv,
      visible: false,
    };
  };
  return [
    mk("ig", "Instagram", cpc("ig_feed_cpc")),
    mk("google", "Google Ads", cpc("google_food_cpc")),
    mk("yelp", "Yelp", cpc("yelp_cpc")),
  ];
}

export interface GrouponEcon {
  discount: number;
  platformTake: number;
  customerPays: number;
  merchantReceives: number;
  cogs: number;
  netPerRedemption: number;
  repeatRate: number;
}

/** Single-customer economics through Groupon — the "pay-per-redemption" old
 *  answer Hibi inverts. Default forced discount 50%, platform take 50%. */
export function grouponEconomics(
  avgCheck: number,
  cogsPct: number,
  discount: number = GROUPON.discountLow + 0.1,
  platformTake: number = GROUPON.platformTake,
): GrouponEcon {
  const customerPays = avgCheck * (1 - discount);
  const merchantReceives = customerPays * (1 - platformTake);
  const cogs = cogsPct * avgCheck; // merchant still serves the full product
  return {
    discount,
    platformTake,
    customerPays,
    merchantReceives,
    cogs,
    netPerRedemption: merchantReceives - cogs,
    repeatRate: GROUPON.repeatRate,
  };
}
