import { describe, it, expect } from "vitest";
import { makeDefaultInputs } from "./presets";
import { offerBreakpoints, breakevenVisitForOffer } from "./offer";

describe("offer breakpoints", () => {
  it("coffee: a small offer profits on visit 1, the default $7 only by visit 2", () => {
    const inputs = makeDefaultInputs("coffee"); // offer $7
    const bp = offerBreakpoints(inputs);
    expect(bp[0]).toBeGreaterThan(0); // some offer profits on visit 1
    expect(bp[0]).toBeLessThan(7); // ...but not the full $7
    expect(bp[1]).toBeGreaterThanOrEqual(7); // $7 breaks even by visit 2
    expect(breakevenVisitForOffer(bp, 7)).toBe(2);
  });

  it("a tiny offer breaks even earlier than a generous one", () => {
    const inputs = makeDefaultInputs("coffee");
    const bp = offerBreakpoints(inputs);
    const small = breakevenVisitForOffer(bp, 1) ?? 99;
    const big = breakevenVisitForOffer(bp, 12) ?? 99;
    expect(small).toBeLessThanOrEqual(big);
  });

  it("an offer above every breakpoint never recovers", () => {
    const inputs = makeDefaultInputs("coffee");
    const bp = offerBreakpoints(inputs);
    const huge = Math.max(...bp) + 100;
    expect(breakevenVisitForOffer(bp, huge)).toBeNull();
  });

  it("high-ticket beauty profits on visit 1 even with a real offer", () => {
    const inputs = makeDefaultInputs("beauty"); // offer $30
    const bp = offerBreakpoints(inputs);
    expect(breakevenVisitForOffer(bp, inputs.discountCurve[0])).toBe(1);
  });
});
