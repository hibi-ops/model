import { describe, it, expect } from "vitest";
import { projectCompetition } from "./competition";

describe("competitor subsidy", () => {
  it("no subsidy → nobody leaves, nothing burned", () => {
    const c = projectCompetition(100, 1000, 0, 0.6);
    expect(c.defectShare).toBe(0);
    expect(c.holdRevenue).toBeCloseTo(100, 6);
    expect(c.competitorBurn).toBe(0);
  });

  it("a bigger subsidy makes more of the network defect (when Hibi holds)", () => {
    const small = projectCompetition(100, 1000, 0.1, 0.6);
    const big = projectCompetition(100, 1000, 0.4, 0.6);
    expect(big.defectShare).toBeGreaterThan(small.defectShare);
    expect(big.holdRevenue).toBeLessThan(small.holdRevenue);
  });

  it("higher loyalty means fewer defect", () => {
    const loose = projectCompetition(100, 1000, 0.3, 0.2);
    const sticky = projectCompetition(100, 1000, 0.3, 0.9);
    expect(sticky.defectShare).toBeLessThan(loose.defectShare);
  });

  it("matching compresses the take by the subsidy gap", () => {
    const c = projectCompetition(100, 1000, 0.3, 0.6);
    expect(c.matchRevenue).toBeCloseTo(70, 6);
  });

  it("the rival burns money to sustain the subsidy", () => {
    const c = projectCompetition(100, 1000, 0.3, 0.6);
    expect(c.competitorBurn).toBeGreaterThan(0);
  });

  it("a loyal network favours holding; a loose one favours matching", () => {
    const loyal = projectCompetition(100, 1000, 0.3, 0.8);
    const loose = projectCompetition(100, 1000, 0.3, 0.2);
    expect(loyal.better).toBe("hold");
    expect(loose.better).toBe("match");
  });
});
