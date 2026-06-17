import { describe, it, expect } from "vitest";
import {
  computeModel,
  resolveNewCustomers,
  retentionFromAvgRevisits,
  creatorCustomersNeeded,
} from "./engine";
import { INDUSTRY_PRESETS, makeDefaultInputs } from "./presets";
import type { Industry } from "./types";

const INDUSTRIES = Object.keys(INDUSTRY_PRESETS) as Industry[];

describe("funnel", () => {
  it("derives N_new from the funnel", () => {
    const input = makeDefaultInputs("coffee");
    // 3 * 2 * 2000 * 0.02 * 0.10 * 1 = 24
    expect(resolveNewCustomers(input)).toBeCloseTo(24, 6);
  });

  it("lets a locked customer count override the funnel", () => {
    const input = { ...makeDefaultInputs("coffee"), lockedNewCustomers: 100 };
    expect(resolveNewCustomers(input)).toBe(100);
  });

  it("maps avg revisits to a consistent geometric retention", () => {
    // r/(1-r) must equal avgRevisits
    for (const a of [0, 1, 2.5, 5]) {
      const r = retentionFromAvgRevisits(a);
      expect(r / (1 - r || 1)).toBeCloseTo(a, 6);
    }
  });
});

describe("commission 口径 (anchor)", () => {
  it("blended take % lands in [10%, 30%] for every preset across revisit levels", () => {
    for (const ind of INDUSTRIES) {
      for (const revisits of [0, 1, 2, 3, 5]) {
        const res = computeModel({
          ...makeDefaultInputs(ind),
          revisitsPerCustomer: revisits,
        });
        expect(res.blendedTakePct).toBeGreaterThanOrEqual(0.1 - 1e-9);
        expect(res.blendedTakePct).toBeLessThanOrEqual(0.3 + 1e-9);
      }
    }
  });

  it("is front-high-back-low: first visit take % strictly exceeds revisit take %", () => {
    const res = computeModel(makeDefaultInputs("coffee"));
    expect(res.rows.length).toBeGreaterThan(1);
    expect(res.rows[0].takePct).toBeGreaterThan(res.rows[1].takePct);
    // non-increasing across all indices
    for (let i = 1; i < res.rows.length; i++) {
      expect(res.rows[i].takePct).toBeLessThanOrEqual(
        res.rows[i - 1].takePct + 1e-9,
      );
    }
  });

  it("with zero revisits the blended take equals the first-visit take (30%)", () => {
    const res = computeModel({
      ...makeDefaultInputs("coffee"),
      revisitsPerCustomer: 0,
    });
    expect(res.blendedTakePct).toBeCloseTo(0.3, 6);
  });

  it("conserves the commission pool: creator + Hibi == total commission", () => {
    const res = computeModel(makeDefaultInputs("restaurant"));
    expect(res.creatorRevenue + res.hibiRevenue).toBeCloseTo(
      res.totalCommission,
      6,
    );
  });
});

describe("merchant ledger", () => {
  it("coffee first visit is a red number, breakeven at the 2nd visit", () => {
    const res = computeModel(makeDefaultInputs("coffee"));
    expect(res.rows[0].perCustomerNet).toBeLessThan(0); // 首单红字
    expect(res.breakevenVisit).toBe(2); // 第2次到店回本
  });

  it("high-ticket beauty is profitable on the first visit", () => {
    const res = computeModel(makeDefaultInputs("beauty"));
    expect(res.rows[0].perCustomerNet).toBeGreaterThan(0);
    expect(res.breakevenVisit).toBe(1);
  });

  it("GMV (customer spend) and Hibi revenue (commission) are never the same number", () => {
    const res = computeModel(makeDefaultInputs("coffee"));
    expect(res.gmv).toBeGreaterThan(res.hibiRevenue);
    expect(res.gmv).toBeGreaterThan(res.totalCommission);
  });
});

describe("incrementality gear", () => {
  it("incremental GMV is below total GMV when incrementality < 100%", () => {
    const res = computeModel(makeDefaultInputs("coffee"));
    expect(res.incrementalGmv).toBeLessThan(res.gmv);
  });

  it("dialing incrementality to 100% makes incremental == total", () => {
    const res = computeModel({
      ...makeDefaultInputs("coffee"),
      incFirst: 1,
      incRevisit: 1,
    });
    expect(res.incrementalGmv).toBeCloseTo(res.gmv, 6);
  });

  it("lower incrementality lowers the dollar-return (每 $1 带回 $X)", () => {
    const honest = computeModel(makeDefaultInputs("coffee"));
    const pretty = computeModel({
      ...makeDefaultInputs("coffee"),
      incFirst: 1,
      incRevisit: 1,
    });
    expect(honest.dollarReturn).toBeLessThan(pretty.dollarReturn);
  });
});

describe("payment fee (§2.7)", () => {
  it("monthly rollup costs the merchant less than per-transaction when there are revisits", () => {
    const perTx = computeModel({
      ...makeDefaultInputs("coffee"),
      feeMode: "per-transaction",
    });
    const rollup = computeModel({
      ...makeDefaultInputs("coffee"),
      feeMode: "monthly-rollup",
    });
    expect(rollup.merchantTotalCost).toBeLessThan(perTx.merchantTotalCost);
  });

  it("the $0.30 fixed fee is a heavy drag on a micro revisit fee", () => {
    // coffee revisit commission = 10% * $15 = $1.50; fixed $0.30 alone is 20%
    const res = computeModel(makeDefaultInputs("coffee"));
    const revisit = res.rows[1];
    const fixedShare = 0.3 / (revisit.commission / revisit.customers);
    expect(fixedShare).toBeCloseTo(0.2, 2);
  });
});

describe("budget cap", () => {
  it("caps new customers and flags when the budget binds", () => {
    const uncapped = computeModel(makeDefaultInputs("coffee"));
    const capped = computeModel({
      ...makeDefaultInputs("coffee"),
      budgetCap: 50,
    });
    expect(capped.budgetCapped).toBe(true);
    expect(capped.newCustomers).toBeLessThan(uncapped.newCustomers);
  });

  it("does not bind when the budget is generous", () => {
    const res = computeModel({
      ...makeDefaultInputs("coffee"),
      budgetCap: 100000,
    });
    expect(res.budgetCapped).toBe(false);
  });
});

describe("creator reality check (§3.2)", () => {
  it("reports how many confirmed customers are needed for a target month", () => {
    const res = computeModel(makeDefaultInputs("restaurant"));
    const needed = creatorCustomersNeeded(res, 400);
    expect(needed).toBeGreaterThan(0);
    expect(Number.isFinite(needed)).toBe(true);
  });
});
