import { describe, it, expect } from "vitest";
import { computeModel } from "./engine";
import { makeDefaultInputs } from "./presets";
import { projectCashflow } from "./cashflow";
import { runMonteCarlo, tornado } from "./montecarlo";

describe("cashflow timeline", () => {
  it("buckets into weeks and front-loads week 1 with the first visits", () => {
    const r = computeModel(makeDefaultInputs("coffee"));
    const flow = projectCashflow(r, 90);
    expect(flow).toHaveLength(Math.round(90 / 7));
    // week 1 holds the first-visit revenue
    expect(flow[0].hibi).toBeCloseTo(r.rows[0].hibiRevenue, 6);
    // week 1 is the biggest single week
    const maxWeek = Math.max(...flow.map((w) => w.hibi));
    expect(flow[0].hibi).toBe(maxWeek);
  });

  it("conserves total Hibi revenue across the weeks", () => {
    const r = computeModel(makeDefaultInputs("restaurant"));
    const flow = projectCashflow(r, 60);
    const sum = flow.reduce((a, w) => a + w.hibi, 0);
    expect(sum).toBeCloseTo(r.hibiRevenue, 4);
  });
});

describe("monte carlo", () => {
  it("returns an ordered P10 ≤ P50 ≤ P90", () => {
    const mc = runMonteCarlo(makeDefaultInputs("coffee"), 400);
    expect(mc.p10).toBeLessThanOrEqual(mc.p50);
    expect(mc.p50).toBeLessThanOrEqual(mc.p90);
    expect(mc.samples).toHaveLength(400);
  });

  it("is deterministic for the same seed", () => {
    const a = runMonteCarlo(makeDefaultInputs("coffee"), 200, 42);
    const b = runMonteCarlo(makeDefaultInputs("coffee"), 200, 42);
    expect(a.p50).toBe(b.p50);
  });
});

describe("tornado", () => {
  it("ranks assumptions by how much they swing the answer", () => {
    const bars = tornado(makeDefaultInputs("coffee"));
    expect(bars.length).toBe(4);
    for (let i = 1; i < bars.length; i++) {
      expect(bars[i].swing).toBeLessThanOrEqual(bars[i - 1].swing);
    }
    expect(bars[0].swing).toBeGreaterThan(0);
  });
});
