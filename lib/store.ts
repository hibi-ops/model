import { create } from "zustand";
import type { Industry, ModelInputs } from "./model/types";
import { makeDefaultInputs } from "./model/presets";
import { resolveNewCustomers } from "./model/engine";
import type { Lang } from "./i18n";

export type Mode = "merchant" | "investor" | "creator";

/** Pass window → how many visit indices realistically land inside it.
 *  A short window truncates the revisit tail → lower GMV & commission. */
export const windowToMaxVisits = (days: number): number =>
  Math.max(1, Math.min(24, Math.round(days / 15)));

/** New customers the funnel would produce (ignoring any locked value). */
const funnelN = (inputs: ModelInputs): number =>
  Math.round(resolveNewCustomers({ ...inputs, lockedNewCustomers: null }));

/** Inputs for an industry, with "每月新客" pre-filled from the funnel so the
 *  primary slider has a sensible starting number. */
const initInputs = (i: Industry): ModelInputs => {
  const inp = makeDefaultInputs(i);
  return { ...inp, lockedNewCustomers: funnelN(inp) };
};

/** Keep inputs internally consistent — revisit take ≤ first take (front-high-back-low)
 *  and no per-visit discount above the check. Applied when loading templates / links. */
const sanitizeInputs = (inp: ModelInputs): ModelInputs => {
  const first = inp.takeCurve[0] ?? 0.3;
  const rev = Math.min(inp.takeCurve[1] ?? 0.1, first);
  return {
    ...inp,
    takeCurve: [first, rev],
    discountCurve: inp.discountCurve.map((d) => Math.min(d, inp.avgCheck)),
  };
};

// honest-assumption scenarios investors can flip with one click
export type Scenario = "low" | "base" | "high";
export const scenarioGears = (
  industry: Industry,
  s: Scenario,
): Pick<ModelInputs, "revisitsPerCustomer" | "incFirst" | "incRevisit"> => {
  const base = makeDefaultInputs(industry).revisitsPerCustomer;
  if (s === "low")
    return {
      revisitsPerCustomer: Math.max(0.5, base - 1),
      incFirst: 0.6,
      incRevisit: 0.25,
    };
  if (s === "high")
    return { revisitsPerCustomer: base + 1, incFirst: 0.95, incRevisit: 0.6 };
  return { revisitsPerCustomer: base, incFirst: 0.85, incRevisit: 0.45 };
};

// street → city scaling assumptions (per-store numbers come live from the engine)
export interface ScaleParams {
  storesPerStreet: number;
  startStreets: number;
  streetsPerYear: number;
  annualChurn: number;
  rampFirstYear: number;
  years: number;
  cityCorridors: number;
  usStorefronts: number; // addressable US shops in Hibi's categories (soft estimate ✎)
  penetration: number; // share of those shops captured — the underwritable belief
}
const defaultScale: ScaleParams = {
  storesPerStreet: 40,
  startStreets: 1,
  streetsPerYear: 4,
  annualChurn: 0.18,
  rampFirstYear: 0.6,
  years: 5,
  cityCorridors: 200,
  usStorefronts: 1_200_000,
  penetration: 0.03,
};

interface State {
  mode: Mode;
  lang: Lang;
  industry: Industry;
  inputs: ModelInputs;
  clickToVisit: number; // traditional-channel funnel gear
  budgetOn: boolean;
  scale: ScaleParams;
  creatorStores: number; // creator view: how many shops they post for
  creatorTarget: number; // creator view: target monthly income
  setMode: (m: Mode) => void;
  setLang: (l: Lang) => void;
  setCreator: (p: { creatorStores?: number; creatorTarget?: number }) => void;
  load: (snap: Record<string, unknown>) => void;
  setIndustry: (i: Industry) => void;
  patch: (p: Partial<ModelInputs>) => void;
  setNewCustomers: (n: number) => void;
  setFunnel: (field: keyof ModelInputs, value: number) => void;
  applyScenario: (s: Scenario) => void;
  setClickToVisit: (v: number) => void;
  setBudgetOn: (on: boolean) => void;
  patchScale: (p: Partial<ScaleParams>) => void;
  reset: () => void;
}

export const useModel = create<State>((set) => ({
  mode: "merchant",
  lang: "en",
  industry: "coffee",
  inputs: initInputs("coffee"),
  clickToVisit: 0.03,
  budgetOn: false,
  scale: { ...defaultScale },
  creatorStores: 3,
  creatorTarget: 400,
  setMode: (mode) => set({ mode }),
  setLang: (lang) => set({ lang }),
  setCreator: (p) => set((s) => ({ ...s, ...p })),
  load: (snap) =>
    set((s) => {
      const merged = { ...s, ...snap } as State;
      if (snap.inputs) {
        // backfill any field a stale link is missing, then keep it consistent
        const inp = sanitizeInputs({
          ...makeDefaultInputs(merged.industry),
          ...(snap.inputs as ModelInputs),
        });
        merged.inputs = inp;
        merged.budgetOn = inp.budgetCap != null; // reconcile the toggle with the real cap
      }
      return merged;
    }),
  setIndustry: (industry) =>
    set({ industry, inputs: initInputs(industry), budgetOn: false }),
  patch: (p) => set((s) => ({ inputs: { ...s.inputs, ...p } })),
  setNewCustomers: (n) =>
    set((s) => ({
      inputs: { ...s.inputs, lockedNewCustomers: Math.round(n) },
    })),
  setFunnel: (field, value) =>
    set((s) => {
      const next = { ...s.inputs, [field]: value };
      return { inputs: { ...next, lockedNewCustomers: funnelN(next) } };
    }),
  applyScenario: (sc) =>
    set((s) => ({ inputs: { ...s.inputs, ...scenarioGears(s.industry, sc) } })),
  setClickToVisit: (clickToVisit) => set({ clickToVisit }),
  setBudgetOn: (budgetOn) =>
    set((s) => ({
      budgetOn,
      inputs: {
        ...s.inputs,
        budgetCap: budgetOn ? (s.inputs.budgetCap ?? 300) : null,
      },
    })),
  patchScale: (p) => set((s) => ({ scale: { ...s.scale, ...p } })),
  reset: () =>
    set((s) => ({
      inputs: initInputs(s.industry),
      clickToVisit: 0.03,
      budgetOn: false,
      scale: { ...defaultScale },
      creatorStores: 3,
      creatorTarget: 400,
    })),
}));
