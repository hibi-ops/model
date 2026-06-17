"use client";

import { useState, type ReactNode } from "react";
import { useModel } from "@/lib/store";
import { INDUSTRY_PRESETS } from "@/lib/model/presets";
import { STR } from "@/lib/i18n";
import { fmt0, fmtMoney, fmtPct } from "@/lib/format";
import { TEMPLATES, templateState } from "@/lib/templates";
import { Dial, SegMini } from "./ui";
import type { Industry } from "@/lib/model/types";

const INDUSTRIES = Object.keys(INDUSTRY_PRESETS) as Industry[];
// short industry labels per lang
const IND_LABEL: Record<string, Record<Industry, string>> = {
  en: {
    coffee: "Coffee",
    restaurant: "Restaurant",
    beauty: "Beauty",
    fitness: "Fitness",
  },
  zh: { coffee: "咖啡", restaurant: "餐厅", beauty: "美甲", fitness: "健身" },
};

export default function Rail() {
  const {
    mode,
    lang,
    industry,
    inputs,
    budgetOn,
    setIndustry,
    patch,
    setNewCustomers,
    setFunnel,
    setBudgetOn,
    load,
  } = useModel();
  const [adv, setAdv] = useState(false);
  const t = STR[lang];
  const c = t.ctl;

  const dAvg = (
    <Dial
      key="avg"
      label={c.avgCheck}
      hint={c.avgCheck_h}
      value={inputs.avgCheck}
      min={5}
      max={200}
      step={1}
      display={fmtMoney(inputs.avgCheck)}
      onChange={(v) =>
        patch({
          avgCheck: v,
          discountCurve: [
            Math.min(inputs.discountCurve[0], v),
            ...inputs.discountCurve.slice(1),
          ],
        })
      }
    />
  );
  const dDisc = (
    <Dial
      key="disc"
      label={c.discount}
      hint={c.discount_h}
      value={inputs.discountCurve[0]}
      min={0}
      max={Math.round(inputs.avgCheck)}
      step={0.5}
      display={fmtMoney(inputs.discountCurve[0])}
      onChange={(v) =>
        patch({ discountCurve: [v, ...inputs.discountCurve.slice(1)] })
      }
    />
  );
  const dNew = (
    <Dial
      key="new"
      label={c.newCustomers}
      hint={c.newCustomers_h}
      value={inputs.lockedNewCustomers ?? 24}
      min={1}
      max={150}
      step={1}
      display={fmt0(inputs.lockedNewCustomers ?? 24)}
      onChange={setNewCustomers}
    />
  );
  const dRev = (
    <Dial
      key="rev"
      label={c.revisits}
      hint={c.revisits_h}
      assumption
      value={inputs.revisitsPerCustomer}
      min={0}
      max={6}
      step={0.1}
      display={inputs.revisitsPerCustomer.toFixed(1) + c.unit_times}
      onChange={(v) => patch({ revisitsPerCustomer: v })}
    />
  );
  const dIncF = (
    <Dial
      key="incf"
      label={c.incFirst}
      hint={c.incFirst_h}
      assumption
      value={inputs.incFirst}
      min={0}
      max={1}
      step={0.05}
      display={fmtPct(inputs.incFirst, 0)}
      onChange={(v) => patch({ incFirst: v })}
    />
  );
  const dIncR = (
    <Dial
      key="incr"
      label={c.incRevisit}
      hint={c.incRevisit_h}
      assumption
      value={inputs.incRevisit}
      min={0}
      max={1}
      step={0.05}
      display={fmtPct(inputs.incRevisit, 0)}
      onChange={(v) => patch({ incRevisit: v })}
    />
  );
  const dTakeF = (
    <Dial
      key="tf"
      label={c.takeFirst}
      value={inputs.takeCurve[0]}
      min={0.1}
      max={0.4}
      step={0.01}
      display={fmtPct(inputs.takeCurve[0])}
      onChange={(v) =>
        patch({ takeCurve: [v, Math.min(inputs.takeCurve[1] ?? 0.1, v)] })
      }
    />
  );
  const dTakeR = (
    <Dial
      key="tr"
      label={c.takeRevisit}
      value={inputs.takeCurve[1] ?? 0.1}
      min={0.05}
      max={Math.min(0.2, inputs.takeCurve[0])}
      step={0.01}
      display={fmtPct(inputs.takeCurve[1] ?? 0.1)}
      onChange={(v) =>
        patch({
          takeCurve: [inputs.takeCurve[0], Math.min(v, inputs.takeCurve[0])],
        })
      }
    />
  );
  const dPool = (
    <Dial
      key="pool"
      label={c.pool}
      hint={c.pool_h}
      value={inputs.poolSplitCreatorFirst}
      min={0.5}
      max={0.9}
      step={0.05}
      display={fmtPct(inputs.poolSplitCreatorFirst, 0)}
      onChange={(v) =>
        patch({ poolSplitCreatorFirst: v, poolSplitCreatorRevisit: v })
      }
    />
  );
  const dWindow = (
    <div className="dial" key="win">
      <div className="dial-head">
        <span className="dial-label">{c.window}</span>
        <span className="dial-val">
          {inputs.passWindowDays}
          {c.unit_days}
        </span>
      </div>
      <SegMini
        value={inputs.passWindowDays}
        onChange={(v) => patch({ passWindowDays: v })}
        options={[7, 30, 60, 90].map((d) => ({ label: String(d), value: d }))}
      />
    </div>
  );
  const dCogs = (
    <Dial
      key="cogs"
      label={c.cogs}
      hint={c.cogs_h}
      value={inputs.cogsPct}
      min={0}
      max={0.7}
      step={0.01}
      display={fmtPct(inputs.cogsPct, 0)}
      onChange={(v) => patch({ cogsPct: v })}
    />
  );
  const dFee = (
    <div className="dial" key="fee">
      <div className="dial-head">
        <span className="dial-label">{c.fee}</span>
      </div>
      <SegMini
        value={inputs.feeMode}
        onChange={(v) => patch({ feeMode: v })}
        options={[
          { label: c.feePer, value: "per-transaction" },
          { label: c.feeRollup, value: "monthly-rollup" },
        ]}
      />
    </div>
  );
  const dBudget = (
    <div key="budget">
      <label className="toggle-row">
        <input
          type="checkbox"
          checked={budgetOn}
          onChange={(e) => setBudgetOn(e.target.checked)}
        />
        <span>{c.budget}</span>
      </label>
      {budgetOn && (
        <Dial
          label={c.budgetAmt}
          value={inputs.budgetCap ?? 300}
          min={50}
          max={2000}
          step={50}
          display={fmtMoney(inputs.budgetCap ?? 300)}
          onChange={(v) => patch({ budgetCap: v })}
        />
      )}
    </div>
  );
  const funnel = (
    <div key="funnel">
      <p className="rail-grp">{c.group_funnel}</p>
      <Dial
        label={c.f_creators}
        value={inputs.creators}
        min={1}
        max={20}
        step={1}
        display={fmt0(inputs.creators)}
        onChange={(v) => setFunnel("creators", v)}
      />
      <Dial
        label={c.f_posts}
        value={inputs.postsPerCreator}
        min={1}
        max={10}
        step={1}
        display={fmt0(inputs.postsPerCreator)}
        onChange={(v) => setFunnel("postsPerCreator", v)}
      />
      <Dial
        label={c.f_reach}
        value={inputs.reachPerPost}
        min={500}
        max={20000}
        step={500}
        display={fmt0(inputs.reachPerPost)}
        onChange={(v) => setFunnel("reachPerPost", v)}
      />
      <Dial
        label={c.f_claim}
        value={inputs.claimRate}
        min={0}
        max={0.1}
        step={0.005}
        display={fmtPct(inputs.claimRate)}
        onChange={(v) => setFunnel("claimRate", v)}
      />
      <Dial
        label={c.f_show}
        assumption
        value={inputs.claimToFirstVisit}
        min={0}
        max={0.5}
        step={0.01}
        display={fmtPct(inputs.claimToFirstVisit)}
        onChange={(v) => setFunnel("claimToFirstVisit", v)}
      />
    </div>
  );

  const primary: ReactNode =
    mode === "merchant"
      ? [dAvg, dDisc, dNew, dRev]
      : mode === "investor"
        ? [dRev, dIncF, dIncR, dTakeF]
        : [dAvg, dNew, dRev, dPool];

  const advanced: ReactNode =
    mode === "merchant"
      ? [
          <div key="a">
            <p className="rail-grp">{c.group_honest}</p>
            {dIncF}
            {dIncR}
          </div>,
          <div key="b">
            <p className="rail-grp">{c.group_pricing}</p>
            {dTakeF}
            {dTakeR}
            {dPool}
            {dWindow}
          </div>,
          funnel,
          <div key="d">
            <p className="rail-grp">{c.group_cost}</p>
            {dCogs}
            {dFee}
            {dBudget}
          </div>,
        ]
      : mode === "investor"
        ? [
            <div key="a">
              <p className="rail-grp">{c.group_pricing}</p>
              {dTakeR}
              {dPool}
              {dWindow}
            </div>,
            <div key="b">
              <p className="rail-grp">{c.group_basics}</p>
              {dAvg}
              {dDisc}
              {dNew}
            </div>,
            funnel,
            <div key="d">
              <p className="rail-grp">{c.group_cost}</p>
              {dCogs}
              {dFee}
              {dBudget}
            </div>,
          ]
        : [
            <div key="a">
              <p className="rail-grp">{c.group_pricing}</p>
              {dTakeF}
              {dTakeR}
              {dWindow}
            </div>,
            <div key="b">
              <p className="rail-grp">{c.group_honest}</p>
              {dIncF}
              {dIncR}
              {dDisc}
            </div>,
            funnel,
            <div key="d">
              <p className="rail-grp">{c.group_cost}</p>
              {dCogs}
              {dFee}
              {dBudget}
            </div>,
          ];

  return (
    <aside className="rail">
      <select
        className="tmpl"
        value=""
        onChange={(e) => {
          const tpl = TEMPLATES.find((x) => x.id === e.target.value);
          if (tpl) load(templateState(tpl));
        }}
      >
        <option value="">
          {lang === "en" ? "Load a scenario…" : "载入一个场景…"}
        </option>
        {TEMPLATES.map((tp) => (
          <option key={tp.id} value={tp.id}>
            {tp.name[lang]}
          </option>
        ))}
      </select>

      <div className="rail-id">
        <h2>{t.aud[mode]}</h2>
        <p>{t.audSub[mode]}</p>
      </div>
      <div className="rail-chips">
        {INDUSTRIES.map((id) => (
          <button
            key={id}
            type="button"
            data-on={id === industry}
            onClick={() => setIndustry(id)}
          >
            {IND_LABEL[lang][id]}
          </button>
        ))}
      </div>
      {primary}
      <button
        type="button"
        className="adv-toggle"
        onClick={() => setAdv((v) => !v)}
      >
        {adv ? t.fewer + " ↑" : t.more + " ↓"}
      </button>
      {adv && <div>{advanced}</div>}
    </aside>
  );
}
