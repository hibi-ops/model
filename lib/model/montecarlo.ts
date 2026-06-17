// Stress test (PLAN §7.7 / §8). Randomise the shaky assumptions a few hundred
// times and report the P10/P50/P90 spread of "$1 brings back $X", plus a tornado
// of which assumption swings the answer most.
//
// Note: dollarReturn is invariant to how many customers show up (both the
// incremental GMV and the merchant cost scale with N), so we only perturb the
// gears that actually move the unit economics: revisits + the two
// incrementality dials (+ commission in the tornado). Cheap pure-function runs,
// seeded for stable (non-flickering) results — no Web Worker needed.

import { computeModel } from "./engine";
import type { ModelInputs } from "./types";

const clamp = (n: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, n));

function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Triangular sample with mode at the current value. */
function tri(rnd: () => number, lo: number, mode: number, hi: number): number {
  if (hi <= lo) return mode;
  const u = rnd();
  const c = (mode - lo) / (hi - lo);
  return u < c
    ? lo + Math.sqrt(u * (hi - lo) * (mode - lo))
    : hi - Math.sqrt((1 - u) * (hi - lo) * (hi - mode));
}

export interface MCResult {
  p10: number;
  p50: number;
  p90: number;
  min: number;
  max: number;
  samples: number[];
}

export function runMonteCarlo(
  inputs: ModelInputs,
  n = 500,
  seed = 1234567,
): MCResult {
  const rnd = mulberry32(seed);
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const rev = tri(
      rnd,
      Math.max(0, inputs.revisitsPerCustomer * 0.5),
      inputs.revisitsPerCustomer,
      inputs.revisitsPerCustomer * 1.5 + 0.3,
    );
    const incF = clamp(
      tri(
        rnd,
        inputs.incFirst - 0.2,
        inputs.incFirst,
        Math.min(1, inputs.incFirst + 0.1),
      ),
      0,
      1,
    );
    const incR = clamp(
      tri(
        rnd,
        inputs.incRevisit - 0.2,
        inputs.incRevisit,
        Math.min(1, inputs.incRevisit + 0.2),
      ),
      0,
      1,
    );
    const r = computeModel({
      ...inputs,
      revisitsPerCustomer: rev,
      incFirst: incF,
      incRevisit: incR,
    });
    out.push(r.dollarReturn);
  }
  out.sort((a, b) => a - b);
  const q = (p: number) =>
    out[clamp(Math.floor(p * out.length), 0, out.length - 1)];
  return {
    p10: q(0.1),
    p50: q(0.5),
    p90: q(0.9),
    min: out[0],
    max: out[out.length - 1],
    samples: out,
  };
}

export interface TornadoBar {
  key: string;
  low: number;
  high: number;
  swing: number;
}

const pair = (a: number, b: number) => ({
  low: Math.min(a, b),
  high: Math.max(a, b),
  swing: Math.abs(a - b),
});

/** How far "$1 brings back" swings when each assumption goes to its low/high. */
export function tornado(inputs: ModelInputs): TornadoBar[] {
  const dr = (patch: Partial<ModelInputs>) =>
    computeModel({ ...inputs, ...patch }).dollarReturn;
  const r = inputs.revisitsPerCustomer;
  const bars: TornadoBar[] = [
    {
      key: "revisits",
      ...pair(
        dr({ revisitsPerCustomer: Math.max(0, r * 0.5) }),
        dr({ revisitsPerCustomer: r * 1.5 + 0.3 }),
      ),
    },
    {
      key: "incFirst",
      ...pair(
        dr({ incFirst: clamp(inputs.incFirst - 0.2, 0, 1) }),
        dr({ incFirst: clamp(inputs.incFirst + 0.1, 0, 1) }),
      ),
    },
    {
      key: "incRevisit",
      ...pair(
        dr({ incRevisit: clamp(inputs.incRevisit - 0.2, 0, 1) }),
        dr({ incRevisit: clamp(inputs.incRevisit + 0.2, 0, 1) }),
      ),
    },
    {
      key: "takeFirst",
      ...pair(
        dr({
          takeCurve: [
            clamp(inputs.takeCurve[0] - 0.05, 0.1, 0.4),
            inputs.takeCurve[1] ?? 0.1,
          ],
        }),
        dr({
          takeCurve: [
            clamp(inputs.takeCurve[0] + 0.05, 0.1, 0.4),
            inputs.takeCurve[1] ?? 0.1,
          ],
        }),
      ),
    },
  ];
  bars.sort((a, b) => b.swing - a.swing);
  return bars;
}
