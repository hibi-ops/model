// Street → city scaling projection (PLAN §7.8). Honest: shows churn drag and
// new-store ramp explicitly, and gives a 保守/中性/乐观 range rather than a
// single hockey-stick. Per-store numbers are fed live from the single-store
// engine, so dragging the store model moves the whole city.

export interface ScaleInputs {
  perStoreHibiMonthly: number; // Hibi revenue per store per month (from engine)
  perStoreGmvMonthly: number; // customer spend per store per month
  storesPerStreet: number; // a main street ≈ 40 stores (CANONICAL)
  startStreets: number; // streets live in year 1 (pilot = 1)
  streetsPerYear: number; // new streets entered each following year
  annualChurn: number; // share of active stores lost per year
  rampFirstYear: number; // a new store earns this fraction of full in its first year
  years: number;
}

export interface ScaleYear {
  year: number;
  streets: number; // streets entered, cumulative
  activeStores: number; // stores still using Hibi
  hibiAnnual: number; // Hibi revenue that year
  gmvAnnual: number; // customer spend that year
}

const clamp = (n: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, n));

export function projectScale(inp: ScaleInputs): ScaleYear[] {
  const out: ScaleYear[] = [];
  let active = 0;
  let cumStreets = 0;
  for (let y = 1; y <= inp.years; y++) {
    const newStreets = y === 1 ? inp.startStreets : inp.streetsPerYear;
    const newStores = newStreets * inp.storesPerStreet;
    const retained = active * (1 - inp.annualChurn);
    // old stores earn a full year; new stores only ramp up partway
    const storeMonths = retained * 12 + newStores * 12 * inp.rampFirstYear;
    active = retained + newStores;
    cumStreets += newStreets;
    out.push({
      year: y,
      streets: cumStreets,
      activeStores: Math.round(active),
      hibiAnnual: storeMonths * inp.perStoreHibiMonthly,
      gmvAnnual: storeMonths * inp.perStoreGmvMonthly,
    });
  }
  return out;
}

export type Band = "low" | "base" | "high";

export const BAND_LABEL: Record<Band, string> = {
  low: "保守",
  base: "中性",
  high: "乐观",
};

const BAND_DELTA: Record<
  Band,
  { dStreets: number; dChurn: number; dRamp: number }
> = {
  low: { dStreets: -1, dChurn: 0.07, dRamp: -0.15 },
  base: { dStreets: 0, dChurn: 0, dRamp: 0 },
  high: { dStreets: 1, dChurn: -0.07, dRamp: 0.15 },
};

/** Project a band by nudging the growth/churn/ramp assumptions. */
export function projectBand(base: ScaleInputs, band: Band): ScaleYear[] {
  const d = BAND_DELTA[band];
  return projectScale({
    ...base,
    streetsPerYear: Math.max(1, base.streetsPerYear + d.dStreets),
    annualChurn: clamp(base.annualChurn + d.dChurn, 0, 0.6),
    rampFirstYear: clamp(base.rampFirstYear + d.dRamp, 0.2, 1),
  });
}
