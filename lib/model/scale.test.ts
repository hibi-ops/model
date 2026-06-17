import { describe, it, expect } from "vitest";
import { projectScale, projectBand, type ScaleInputs } from "./scale";

const base: ScaleInputs = {
  perStoreHibiMonthly: 60,
  perStoreGmvMonthly: 1200,
  storesPerStreet: 40,
  startStreets: 1,
  streetsPerYear: 2,
  annualChurn: 0.18,
  rampFirstYear: 0.6,
  years: 5,
};

describe("scale projection", () => {
  it("starts year 1 with the pilot streets' worth of stores", () => {
    const p = projectScale(base);
    expect(p[0].activeStores).toBe(base.startStreets * base.storesPerStreet);
    expect(p).toHaveLength(5);
  });

  it("grows active stores and revenue over the years", () => {
    const p = projectScale(base);
    for (let i = 1; i < p.length; i++) {
      expect(p[i].activeStores).toBeGreaterThan(p[i - 1].activeStores);
      expect(p[i].hibiAnnual).toBeGreaterThan(p[i - 1].hibiAnnual);
    }
  });

  it("higher churn leaves fewer stores in the final year", () => {
    const low = projectScale({ ...base, annualChurn: 0.1 });
    const high = projectScale({ ...base, annualChurn: 0.35 });
    const last = (a: typeof low) => a[a.length - 1].activeStores;
    expect(last(high)).toBeLessThan(last(low));
  });

  it("Hibi annual revenue tracks the per-store number it is fed", () => {
    const a = projectScale(base);
    const b = projectScale({ ...base, perStoreHibiMonthly: 120 });
    expect(b[4].hibiAnnual).toBeGreaterThan(a[4].hibiAnnual * 1.9);
  });

  it("bands are ordered 保守 < 中性 < 乐观 in the final year", () => {
    const low = projectBand(base, "low");
    const mid = projectBand(base, "base");
    const high = projectBand(base, "high");
    const y = (a: typeof low) => a[a.length - 1].hibiAnnual;
    expect(y(low)).toBeLessThan(y(mid));
    expect(y(mid)).toBeLessThan(y(high));
  });
});
