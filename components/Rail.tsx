"use client";

import { useState, type ReactNode } from "react";
import { useModel, windowToMaxVisits } from "@/lib/store";
import { retentionFromAvgRevisits } from "@/lib/model/engine";
import { INDUSTRY_PRESETS } from "@/lib/model/presets";
import { STR } from "@/lib/i18n";
import { fmt0, fmtMoney, fmtPct } from "@/lib/format";
import { TEMPLATES, templateState } from "@/lib/templates";
import { Dial, SegMini } from "./ui";
import type { Industry } from "@/lib/model/types";

const INDUSTRIES = Object.keys(INDUSTRY_PRESETS) as Industry[];
const IND_LABEL: Record<string, Record<Industry, string>> = {
  en: {
    coffee: "Coffee",
    restaurant: "Restaurant",
    beauty: "Beauty",
    fitness: "Fitness",
  },
  zh: { coffee: "咖啡", restaurant: "餐厅", beauty: "美甲", fitness: "健身" },
};

type GroupKey = "biz" | "acq" | "repeat" | "pricing" | "assume" | "budget";

export default function Rail() {
  const {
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
  const [open, setOpen] = useState<Record<string, boolean>>({
    biz: true,
    acq: true,
    repeat: true,
  });
  const c = STR[lang].ctl;
  const toggle = (k: string) => setOpen((o) => ({ ...o, [k]: !o[k] }));

  // revisits the window actually realises (≤ the slider's uncapped average) —
  // surfaces the window↔revisits link so the two no longer silently contradict.
  const rr = retentionFromAvgRevisits(inputs.revisitsPerCustomer);
  const maxV = windowToMaxVisits(inputs.passWindowDays);
  let effRevisits = 0;
  for (let k = 2; k <= maxV; k++) effRevisits += Math.pow(rr, k - 1);
  const revSub = `${c.revisits_sub} · ${c.revisits_eff(effRevisits.toFixed(1))}`;

  const dAvg = (
    <Dial
      key="avg"
      label={c.avgCheck}
      hint={c.avgCheck_h}
      subhint={c.avgCheck_sub}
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
  const dCogs = (
    <Dial
      key="cogs"
      label={c.cogs}
      hint={c.cogs_h}
      subhint={c.cogs_sub}
      value={inputs.cogsPct}
      min={0}
      max={0.7}
      step={0.01}
      display={fmtPct(inputs.cogsPct, 0)}
      onChange={(v) => patch({ cogsPct: v })}
    />
  );
  const dNew = (
    <Dial
      key="new"
      label={c.newCustomers}
      hint={c.newCustomers_h + " " + c.newCustomers_d}
      subhint={c.newCustomers_sub}
      value={inputs.lockedNewCustomers ?? 24}
      min={1}
      max={150}
      step={1}
      display={fmt0(inputs.lockedNewCustomers ?? 24)}
      onChange={setNewCustomers}
    />
  );
  const dDisc = (
    <Dial
      key="disc"
      label={c.discount}
      hint={c.discount_h}
      subhint={c.discount_sub}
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
  const dRev = (
    <Dial
      key="rev"
      label={c.revisits}
      hint={c.revisits_h}
      subhint={revSub}
      assumption
      value={inputs.revisitsPerCustomer}
      min={0}
      max={6}
      step={0.1}
      display={inputs.revisitsPerCustomer.toFixed(1) + c.unit_times}
      onChange={(v) => patch({ revisitsPerCustomer: v })}
    />
  );
  const dWindow = (
    <div className="dial" key="win" title={c.window_h}>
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
      <p className="dial-sub">{c.window_sub}</p>
    </div>
  );
  const dTakeF = (
    <Dial
      key="tf"
      label={c.takeFirst}
      hint={c.takeFirst_h}
      subhint={c.takeFirst_sub}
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
      hint={c.takeRevisit_h}
      subhint={c.takeRevisit_sub}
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
      subhint={c.pool_sub}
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
      <p className="dial-sub">{c.fee_sub}</p>
    </div>
  );
  const dIncF = (
    <Dial
      key="incf"
      label={c.incFirst}
      hint={c.incFirst_h}
      subhint={c.incFirst_sub}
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
      subhint={c.incRevisit_sub}
      assumption
      value={inputs.incRevisit}
      min={0}
      max={1}
      step={0.05}
      display={fmtPct(inputs.incRevisit, 0)}
      onChange={(v) => patch({ incRevisit: v })}
    />
  );
  const dCreators = (
    <Dial
      key="cr"
      label={c.f_creators}
      subhint={c.f_creators_sub}
      value={inputs.creators}
      min={1}
      max={20}
      step={1}
      display={fmt0(inputs.creators)}
      onChange={(v) => setFunnel("creators", v)}
    />
  );
  const dPosts = (
    <Dial
      key="po"
      label={c.f_posts}
      subhint={c.f_posts_sub}
      value={inputs.postsPerCreator}
      min={1}
      max={10}
      step={1}
      display={fmt0(inputs.postsPerCreator)}
      onChange={(v) => setFunnel("postsPerCreator", v)}
    />
  );
  const dReach = (
    <Dial
      key="re"
      label={c.f_reach}
      subhint={c.f_reach_sub}
      value={inputs.reachPerPost}
      min={500}
      max={20000}
      step={500}
      display={fmt0(inputs.reachPerPost)}
      onChange={(v) => setFunnel("reachPerPost", v)}
    />
  );
  const dClaim = (
    <Dial
      key="cl"
      label={c.f_claim}
      subhint={c.f_claim_sub}
      value={inputs.claimRate}
      min={0}
      max={0.1}
      step={0.005}
      display={fmtPct(inputs.claimRate)}
      onChange={(v) => setFunnel("claimRate", v)}
    />
  );
  const dShow = (
    <Dial
      key="sh"
      label={c.f_show}
      subhint={c.f_show_sub}
      assumption
      value={inputs.claimToFirstVisit}
      min={0}
      max={0.5}
      step={0.01}
      display={fmtPct(inputs.claimToFirstVisit)}
      onChange={(v) => setFunnel("claimToFirstVisit", v)}
    />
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

  const funnelNote = (
    <p className="rail-note" key="funnel-note">
      {c.funnel_d}
    </p>
  );

  const GROUPS: { key: GroupKey; dials: ReactNode[] }[] = [
    { key: "biz", dials: [dAvg, dCogs] },
    { key: "acq", dials: [dNew, dDisc] },
    { key: "repeat", dials: [dRev, dWindow] },
    { key: "pricing", dials: [dTakeF, dTakeR, dPool, dFee] },
    {
      key: "assume",
      dials: [
        dIncF,
        dIncR,
        funnelNote,
        dCreators,
        dPosts,
        dReach,
        dClaim,
        dShow,
      ],
    },
    { key: "budget", dials: [dBudget] },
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
          {lang === "en" ? "Load a preset scenario…" : "载入预设情景…"}
        </option>
        {TEMPLATES.map((tp) => (
          <option key={tp.id} value={tp.id}>
            {tp.name[lang]}
          </option>
        ))}
      </select>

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

      {GROUPS.map((g) => {
        const gi = c.groups[g.key];
        const isOpen = !!open[g.key];
        return (
          <div className="cat" key={g.key}>
            <button
              type="button"
              className="cat-head"
              data-open={isOpen}
              onClick={() => toggle(g.key)}
            >
              <span className="cat-tt">
                <span className="cat-t">{gi.t}</span>
                <span className="cat-d">{gi.d}</span>
              </span>
              <span className="cat-chev">{isOpen ? "−" : "+"}</span>
            </button>
            {isOpen && <div className="cat-body">{g.dials}</div>}
          </div>
        );
      })}

      <p className="rail-legend">{c.pencil_legend}</p>
    </aside>
  );
}
