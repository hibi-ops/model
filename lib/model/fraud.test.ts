import { describe, it, expect } from "vitest";
import { projectFraud } from "./fraud";

describe("fraud controls", () => {
  it("splits attempts into caught + leaked", () => {
    const f = projectFraud(100, 1200, 5000, 0.15, 0.85);
    expect(f.attempts).toBeCloseTo(15, 6);
    expect(f.caught + f.leaked).toBeCloseTo(f.attempts, 6);
  });

  it("a higher catch rate leaks less money", () => {
    const low = projectFraud(100, 1200, 5000, 0.15, 0.6);
    const high = projectFraud(100, 1200, 5000, 0.15, 0.9);
    expect(high.leakedCost).toBeLessThan(low.leakedCost);
  });

  it("controls save the difference vs paying every attempt on the spot", () => {
    const f = projectFraud(100, 1200, 5000, 0.2, 0.85);
    expect(f.saved).toBeCloseTo(f.naiveCost - f.leakedCost, 6);
    expect(f.saved).toBeGreaterThan(0);
  });

  it("reports residual leakage as a share of spend", () => {
    const f = projectFraud(100, 1200, 5000, 0.15, 0.85);
    expect(f.leakageRate).toBeGreaterThanOrEqual(0);
    expect(f.leakageRate).toBeLessThan(1);
  });
});
