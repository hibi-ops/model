// The offer is the one lever a merchant truly controls, so make it answerable:
// "how big a sweetener can I give and still break even by visit N?"
//
// A customer's per-visit net is LINEAR in the first-visit offer, so the max
// offer that still breaks even by visit k is simply the cumulative net through
// visit k evaluated with a zero first-visit offer. We get that straight from the
// engine — no separate formula to drift out of sync.

import { computeModel } from "./engine";
import type { ModelInputs } from "./types";

/** Max first-visit offer ($) that still breaks even BY each visit.
 *  Index 0 = visit 1, index 1 = visit 2, … (a value < 0 means even a free
 *  offer doesn't break even by that visit). */
export function offerBreakpoints(inputs: ModelInputs): number[] {
  const zeroOffer = computeModel({
    ...inputs,
    discountCurve: [0, ...inputs.discountCurve.slice(1)],
  });
  return zeroOffer.rows.map((r) => r.cumPerCustomerNet);
}

/** Which visit a given first-visit offer breaks even on (1-based), or null if
 *  it never recovers within the window. */
export function breakevenVisitForOffer(
  breakpoints: number[],
  offer: number,
): number | null {
  const i = breakpoints.findIndex((max) => offer <= max + 1e-9);
  return i === -1 ? null : i + 1;
}
