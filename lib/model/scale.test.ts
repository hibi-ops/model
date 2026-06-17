import { describe, it, expect } from "vitest";
import {
  projectScale,
  projectBand,
  cityCeiling,
  nationalCeiling,
  penetrationLadder,
  type ScaleInputs,
} from "./scale";

const base: ScaleInputs = {
  perStoreHibiMonthly: 60,
  perStoreGmvMonthly: 1200,
  storesPerStreet: 40,
  startStreets: 1,
  streetsPerYear: 2,
  annualChurn: 0.18,
  rampFirstYear: 0.6,
  years: 5,
  cityCorridors: 200,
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

  it("city ceiling is the full-coverage TAM and dwarfs the 5-year path", () => {
    const ceil = cityCeiling(base);
    expect(ceil.shops).toBe(base.cityCorridors * base.storesPerStreet);
    // every shop, full year, at the per-store rate
    expect(ceil.hibiAnnual).toBe(ceil.shops * base.perStoreHibiMonthly * 12);
    expect(ceil.gmvAnnual).toBe(ceil.shops * base.perStoreGmvMonthly * 12);
    // the ceiling is far above where a churn-dragged 5-year path lands
    const path = projectScale(base);
    expect(ceil.hibiAnnual).toBeGreaterThan(
      path[path.length - 1].hibiAnnual * 5,
    );
  });

  it("national ceiling scales the per-store unit across every US storefront", () => {
    const nat = nationalCeiling(60, 1200, 1_200_000);
    expect(nat.gmvAnnual).toBe(1_200_000 * 1200 * 12); // $17.28B in-store pool
    expect(nat.hibiAnnual).toBe(1_200_000 * 60 * 12); // $864M Hibi ceiling
    expect(nat.gmvAnnual).toBeGreaterThan(nat.hibiAnnual); // pool ≠ revenue
  });

  it("penetration ladder rises monotonically and each rung = pen × shops × unit", () => {
    const ladder = penetrationLadder(60, 1200, 1_200_000);
    expect(ladder).toHaveLength(4);
    expect(ladder[1].pen).toBe(0.03);
    expect(ladder[1].hibiAnnual).toBe(0.03 * 1_200_000 * 60 * 12); // $25.9M at 3%
    for (let i = 1; i < ladder.length; i++) {
      expect(ladder[i].hibiAnnual).toBeGreaterThan(ladder[i - 1].hibiAnnual);
    }
  });
});
