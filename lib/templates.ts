// One-click scenario presets (PLAN §4). Each loads a full parameter pack + the
// audience it's best told to. Covers all three modes and a range of industries.
import { makeDefaultInputs } from "./model/presets";
import { resolveNewCustomers } from "./model/engine";
import type { Industry, ModelInputs } from "./model/types";
import type { Mode } from "./store";

export interface Template {
  id: string;
  name: { en: string; zh: string };
  mode: Mode;
  industry: Industry;
  patch: Partial<ModelInputs>;
  creatorStores?: number;
  creatorTarget?: number;
}

export const TEMPLATES: Template[] = [
  // ---- merchant ----
  {
    id: "cold-coffee",
    name: { en: "Cold-start café", zh: "新店冷启动 · 咖啡" },
    mode: "merchant",
    industry: "coffee",
    patch: { lockedNewCustomers: 14, revisitsPerCustomer: 1.6 },
  },
  {
    id: "busy-bakery",
    name: { en: "Established bakery", zh: "成熟门店 · 烘焙" },
    mode: "merchant",
    industry: "coffee",
    patch: { avgCheck: 18, lockedNewCustomers: 30, revisitsPerCustomer: 2.8 },
  },
  {
    id: "weekend-restaurant",
    name: { en: "Weekend peak · restaurant", zh: "周末高峰 · 餐厅" },
    mode: "merchant",
    industry: "restaurant",
    patch: { lockedNewCustomers: 40, revisitsPerCustomer: 1.8 },
  },
  {
    id: "cocktail-bar",
    name: { en: "Cocktail bar", zh: "鸡尾酒吧" },
    mode: "merchant",
    industry: "restaurant",
    patch: { avgCheck: 60, lockedNewCustomers: 35, revisitsPerCustomer: 1.6 },
  },
  {
    id: "high-nails",
    name: { en: "High-ticket nails", zh: "高客单 · 美甲" },
    mode: "merchant",
    industry: "beauty",
    patch: { lockedNewCustomers: 22, revisitsPerCustomer: 1.2 },
  },
  {
    id: "loyal-salon",
    name: { en: "High-retention salon", zh: "高复访 · 美发" },
    mode: "merchant",
    industry: "beauty",
    patch: { lockedNewCustomers: 18, revisitsPerCustomer: 2.2 },
  },
  {
    id: "gym",
    name: { en: "Membership gym", zh: "会员制 · 健身" },
    mode: "merchant",
    industry: "fitness",
    patch: { lockedNewCustomers: 26, revisitsPerCustomer: 0.8 },
  },
  {
    id: "premium-gym",
    name: { en: "Premium studio", zh: "高端 · 健身工作室" },
    mode: "merchant",
    industry: "fitness",
    patch: { avgCheck: 160, lockedNewCustomers: 20, revisitsPerCustomer: 1.0 },
  },
  {
    id: "viral",
    name: { en: "Demand surge · restaurant", zh: "突发流量 · 餐厅" },
    mode: "merchant",
    industry: "restaurant",
    patch: { lockedNewCustomers: 130, revisitsPerCustomer: 1.5 },
  },
  {
    id: "tight-budget",
    name: { en: "Budget-capped", zh: "预算受限 · 启用上限" },
    mode: "merchant",
    industry: "coffee",
    patch: { lockedNewCustomers: 40, revisitsPerCustomer: 2.5, budgetCap: 150 },
  },
  {
    id: "winter",
    name: { en: "Off-season · café", zh: "淡季承压 · 咖啡" },
    mode: "merchant",
    industry: "coffee",
    patch: {
      lockedNewCustomers: 8,
      revisitsPerCustomer: 0.7,
      incFirst: 0.55,
      incRevisit: 0.2,
    },
  },

  // ---- investor ----
  {
    id: "investor-base",
    name: { en: "Investor · base case", zh: "投资人 · 中性情景" },
    mode: "investor",
    industry: "coffee",
    patch: {},
  },
  {
    id: "investor-bear",
    name: { en: "Investor · conservative case", zh: "投资人 · 保守情景" },
    mode: "investor",
    industry: "coffee",
    patch: { revisitsPerCustomer: 1.0, incFirst: 0.6, incRevisit: 0.25 },
  },

  // ---- creator ----
  {
    id: "creator-fulltime",
    name: { en: "Creator · full-time", zh: "创作者 · 全职" },
    mode: "creator",
    industry: "restaurant",
    patch: { revisitsPerCustomer: 2.0 },
    creatorStores: 8,
    creatorTarget: 800,
  },
  {
    id: "creator-side",
    name: { en: "Creator · part-time", zh: "创作者 · 兼职" },
    mode: "creator",
    industry: "coffee",
    patch: {},
    creatorStores: 2,
    creatorTarget: 300,
  },
];

export function templateState(t: Template): {
  mode: Mode;
  industry: Industry;
  inputs: ModelInputs;
  creatorStores?: number;
  creatorTarget?: number;
} {
  const base = makeDefaultInputs(t.industry);
  const lockedNewCustomers =
    t.patch.lockedNewCustomers ??
    Math.round(resolveNewCustomers({ ...base, lockedNewCustomers: null }));
  return {
    mode: t.mode,
    industry: t.industry,
    inputs: { ...base, lockedNewCustomers, ...t.patch },
    ...(t.creatorStores != null ? { creatorStores: t.creatorStores } : {}),
    ...(t.creatorTarget != null ? { creatorTarget: t.creatorTarget } : {}),
  };
}
