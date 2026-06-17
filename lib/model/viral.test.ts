import { describe, it, expect } from "vitest";
import { makeDefaultInputs } from "./presets";
import { projectViral } from "./viral";

const opts = { spikeMult: 20, spikeDay: 7, capsOn: false, days: 45 };

describe("viral spike", () => {
  it("spikes first visits on the spike day vs a normal day", () => {
    const v = projectViral(makeDefaultInputs("coffee"), opts);
    expect(v.series[7].first).toBeGreaterThan(v.series[1].first * 3);
    expect(v.series).toHaveLength(45);
  });

  it("grows a revisit tail in the weeks after the spike", () => {
    const v = projectViral(makeDefaultInputs("coffee"), opts);
    // no revisits on day 0, but plenty two weeks after the spike
    expect(v.series[0].revisits).toBe(0);
    expect(v.series[21].revisits).toBeGreaterThan(0);
  });

  it("caps protect the budget: funded first visits stop, demand is turned away", () => {
    const capped = { ...makeDefaultInputs("coffee"), budgetCap: 80 };
    const v = projectViral(capped, { ...opts, capsOn: true });
    expect(v.totalTurnedAway).toBeGreaterThan(0);
    // cumulative first-visit spend never blows far past the budget
    const lastCum = v.series[v.series.length - 1].cumFirstSpend;
    expect(lastCum).toBeLessThanOrEqual(80 * 1.05);
  });

  it("no caps → nothing turned away", () => {
    const v = projectViral(
      { ...makeDefaultInputs("coffee"), budgetCap: 80 },
      { ...opts, capsOn: false },
    );
    expect(v.totalTurnedAway).toBeCloseTo(0, 6);
  });
});
