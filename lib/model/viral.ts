// Sudden viral spike (PLAN §6). A day-level sim: one post's reach jumps ×N on a
// day → a surge of first visits → budget burns down → caps protect the budget
// (new passes stop, but already-issued passes keep redeeming) → a revisit long
// tail keeps paying out for weeks. The real value is in the tail, not the spike.

import type { ModelInputs } from "./types";
import { resolveNewCustomers } from "./engine";

const at = (c: number[], i: number) =>
  c.length ? c[Math.min(i, c.length - 1)] : 0;

export interface ViralOpts {
  spikeMult: number; // reach multiplier on the spike day (×10–50)
  spikeDay: number; // which day the post pops
  capsOn: boolean; // cap new-pass issuance to the budget
  days: number; // horizon
}

export interface ViralDay {
  day: number;
  first: number; // funded first visits
  turnedAway: number; // first-visit demand the budget couldn't fund
  revisits: number;
  merchantSpend: number;
  creatorIncome: number;
  cumFirstSpend: number; // cumulative spend on first visits (what the budget gates)
}

export interface ViralResult {
  series: ViralDay[];
  spikeIdx: number;
  tailIdx: number; // ~30 days after the spike
  totalTurnedAway: number;
  budget: number | null;
}

export function projectViral(
  inputs: ModelInputs,
  opts: ViralOpts,
): ViralResult {
  const N = opts.days;
  const monthlyNew = resolveNewCustomers(inputs);
  const baseDaily = monthlyNew / 30;
  const avgRevisits = Math.max(0, inputs.revisitsPerCustomer);
  const window = Math.max(1, inputs.passWindowDays);

  // per-customer economics
  const avg = inputs.avgCheck;
  const firstComm = at(inputs.takeCurve, 0) * avg;
  const revComm = at(inputs.takeCurve, 1) * avg;
  const fee = (comm: number) => inputs.feePct * comm + inputs.feeFixed;
  const firstCost = firstComm + at(inputs.discountCurve, 0) + fee(firstComm);
  const revCost = revComm + at(inputs.discountCurve, 1) + fee(revComm);
  const creatorFirst = firstComm * inputs.poolSplitCreatorFirst;
  const creatorRev = revComm * inputs.poolSplitCreatorRevisit;

  // first-visit demand per day: baseline + a spike lump over 4 days
  const demand = new Array<number>(N).fill(baseDaily);
  const spikeLump = opts.spikeMult * baseDaily * 4;
  const spikeW = [0.4, 0.3, 0.2, 0.1];
  for (let k = 0; k < spikeW.length; k++) {
    const d = opts.spikeDay + k;
    if (d < N) demand[d] += spikeLump * spikeW[k];
  }

  const budget =
    opts.capsOn && inputs.budgetCap != null ? inputs.budgetCap : null;
  const fundedFirst = new Array<number>(N).fill(0);
  const series: ViralDay[] = [];
  let cumFirstSpend = 0;
  let totalTurnedAway = 0;

  for (let d = 0; d < N; d++) {
    // budget gates NEW first visits only
    let funded = demand[d];
    if (budget != null && firstCost > 0) {
      const room = Math.max(0, (budget - cumFirstSpend) / firstCost);
      funded = Math.min(demand[d], room);
    }
    const turned = demand[d] - funded;
    totalTurnedAway += turned;
    fundedFirst[d] = funded;
    cumFirstSpend += funded * firstCost;

    // revisits: each earlier funded cohort drips revisits for `window` days
    let revisits = 0;
    for (let c = Math.max(0, d - window); c < d; c++) {
      revisits += fundedFirst[c] * (avgRevisits / window);
    }

    series.push({
      day: d,
      first: funded,
      turnedAway: turned,
      revisits,
      merchantSpend: funded * firstCost + revisits * revCost,
      creatorIncome: funded * creatorFirst + revisits * creatorRev,
      cumFirstSpend,
    });
  }

  return {
    series,
    spikeIdx: opts.spikeDay,
    tailIdx: Math.min(N - 1, opts.spikeDay + 30),
    totalTurnedAway,
    budget,
  };
}
