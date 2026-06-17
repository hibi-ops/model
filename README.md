# Hibi — 价值模型 · 交互 Demo

手机可看、terminal 级精度的可交互经济模型：拖变量实时看 Hibi 对单店 / 街区 / NYC 创造多少价值，与传统营销公允对照，含 stress test 与突然爆款。

> 蓝图见 `04-Strategy/`（PLAN）。口径权威为 `04-Strategy/CANONICAL.md`。
> 遵守 CANONICAL §10 禁用词表（无 归因/attribution/ROAS/ROI/conversion/转化/结算 等）。

## 口径（LOCKED 2026-06-16）

佣金 = **抽成% × 该次消费额**，前高后低（首次 30% → 回访 ~10%），blended ∈ **[10%, 30%]**，creator 拿大头（池默认 70 / 30）。
注意：与 BUSINESS-MODEL 总纲的"固定带客费"口径不同，demo 以摘要口径为准（未回写对外权威文件）。

## 栈

- Next.js 15 + TypeScript（与 `Repos/website` 同栈）
- 引擎纯 TS：`lib/model/`（`engine.ts` 无副作用）+ Vitest 单测
- 设计系统：移植 website globals.css v14.1 token + FoodDelicious 字体

## 引擎结构 `lib/model/`

| 文件 | 作用 |
|---|---|
| `types.ts` | 输入 / 输出 / 单次行类型 |
| `engine.ts` | `computeModel()` 纯函数 + 漏斗 / 几何回访分布 / 回本点 |
| `presets.ts` | 四行业预设 + `makeDefaultInputs()`（数字皆假设，可调） |
| `benchmarks.ts` | 传统营销 2026 基准（带来源，可调） |
| `engine.test.ts` | 口径锚点：blended ∈ [10,30]、前高后低、增量性、手续费归集、回本点、预算上限 |

## 跑

```bash
npm install
npm test        # vitest 单测
npm run dev     # localhost:3000 — P0 烟雾页（四行业基准跑分）
```

## Build 阶段（PLAN §11）

- **P0** ✅ repo + token/字体 + 引擎骨架 + 单测红绿
- P1 双模式 + KPI + Hibi vs 传统漏斗 + Groupon 面板
- P2 商家 P&L + creator 账本 + waterfall + 通行证时间线 + 规模化
- P3 模版库 + 爆款时间轴 + Stress Lab + P10/P50/P90 + tornado
- P4 移动端 + 分享 URL + 假设抽屉 + hover 解释
- P5 单测全绿 + 数字交叉核对 + 手机实测 + 基准刷新
