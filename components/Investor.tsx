"use client";

import { useState } from "react";
import { useModel } from "@/lib/store";
import type { ModelResult } from "@/lib/model/types";
import { STR } from "@/lib/i18n";
import { fmtMoney, fmt0, fmtPct, fmtX, fmtBig } from "@/lib/format";
import {
  projectScale,
  projectBand,
  cityCeiling,
  nationalCeiling,
  type ScaleInputs,
} from "@/lib/model/scale";
import { Dial } from "./ui";
import StressLab from "./StressLab";
import ViralSpike from "./ViralSpike";
import Fraud from "./Fraud";
import Competition from "./Competition";

export default function Investor({ result: r }: { result: ModelResult }) {
  const { lang, inputs, scale, patchScale, applyScenario } = useModel();
  const ti = STR[lang].investor;
  const ts = STR[lang].scale;
  const c = STR[lang].ctl;
  const tt = STR[lang];
  const [adv, setAdv] = useState(false);
  const [scen, setScen] = useState<"low" | "base" | "high">("base");
  const runScenario = (k: "low" | "base" | "high") => {
    setScen(k);
    applyScenario(k);
  };

  // one-city build path (the bottom rung — proof, not headline)
  const sc: ScaleInputs = {
    ...scale,
    perStoreHibiMonthly: r.hibiRevenue,
    perStoreGmvMonthly: r.gmv,
  };
  const mid = projectScale(sc);
  const low = projectBand(sc, "low");
  const high = projectBand(sc, "high");
  const maxVal = Math.max(...high.map((y) => y.hibiAnnual), 1);
  const ceil = cityCeiling(sc); // one-city full-coverage ceiling (demoted to a tag)

  // the headline: the national in-store spend pool Hibi reroutes
  const national = nationalCeiling(r.hibiRevenue, r.gmv, scale.usStorefronts);

  // the underwritable number: Hibi revenue at the chosen market penetration
  const penShops = scale.penetration * scale.usStorefronts;
  const penHibi = penShops * r.hibiRevenue * 12;
  const penPool = penShops * r.gmv * 12;

  return (
    <>
      {/* RUNG 1 — the pool Hibi reroutes (headline) */}
      <section className="beat invest-hero">
        <p className="beat-eye">{ti.hero_eyebrow}</p>
        <p className="invest-num">
          <span className="invest-big">{fmtBig(national.gmvAnnual)}</span>
          <span className="invest-unit">{ti.hero_unit}</span>
        </p>
        <p className="invest-pre">{ti.hero_pre}</p>
        <p className="invest-take">{ti.hero_take}</p>
        <p className="invest-sub">{ti.hero_sub}</p>
      </section>

      {/* RUNG 2 — the figure a VC underwrites: penetration band */}
      <section className="beat">
        <p className="beat-eye">{ti.pen_eyebrow}</p>
        <h2 className="beat-h">{ti.pen_title}</h2>
        <p className="invest-num" style={{ marginTop: 18 }}>
          <span className="invest-big fig-accent">{fmtBig(penHibi)}</span>
          <span className="invest-unit">{ti.hero_unit_rev}</span>
        </p>
        <p className="pen-lead">
          {ti.pen_lead(
            fmtPct(scale.penetration, scale.penetration < 0.01 ? 1 : 0),
            fmtBig(penHibi),
            fmtBig(penPool),
          )}
        </p>
        <div className="dial-inline" style={{ maxWidth: 380 }}>
          <Dial
            label={ti.pen_dial}
            subhint={ti.pen_dial_sub}
            assumption
            value={scale.penetration}
            min={0.005}
            max={0.15}
            step={0.005}
            display={fmtPct(scale.penetration, 1)}
            onChange={(v) => patchScale({ penetration: v })}
          />
        </div>

        <p className="build-lead">{ti.build_lead}</p>
        <div className="years">
          {mid.map((y, i) => {
            const h = (y.hibiAnnual / maxVal) * 100;
            const loP = (low[i].hibiAnnual / maxVal) * 100;
            const hiP = (high[i].hibiAnnual / maxVal) * 100;
            return (
              <div className="yr-col" key={y.year}>
                <span className="yr-val">{fmtBig(y.hibiAnnual)}</span>
                <span className="yr-area">
                  <span className="yr-base" />
                  <span
                    className="yr-range"
                    style={{
                      bottom: Math.min(loP, hiP) + "%",
                      height: Math.abs(hiP - loP) + "%",
                    }}
                  />
                  <span className="yr-fill" style={{ height: h + "%" }} />
                </span>
                <span className="yr-x">{ts.yr(y.year)}</span>
                <span className="yr-sub">{ts.shops(fmt0(y.activeStores))}</span>
              </div>
            );
          })}
        </div>
        <p className="read">{tt.read.scale}</p>
        <p className="proof-tag">{ti.proof_tag(fmtBig(ceil.hibiAnnual))}</p>
      </section>

      {/* RUNG 3 — the unit beneath it */}
      <section className="beat">
        <p className="invest-klead">{ti.k_lead}</p>
        <div className="kstats">
          <div title={ti.k_gmv_h}>
            <div className="kstat-num kstat-sm">{fmtMoney(r.gmv)}</div>
            <div className="kstat-lab">{ti.k_gmv}</div>
            <div className="kstat-tag">{ti.k_gmv_tag}</div>
          </div>
          <KStat n={fmtMoney(r.hibiRevenue)} l={ti.k_hibi} accent />
          <KStat
            n={fmtPct(r.blendedTakePct)}
            l={ti.k_take}
            hint={ti.k_take_h}
          />
          <KStat n={fmtMoney(r.creatorRevenue)} l={ti.k_creator} />
        </div>
        <div className="dial-inline" style={{ marginTop: 28 }}>
          <Dial
            label={c.s_perStreet}
            assumption
            value={scale.storesPerStreet}
            min={10}
            max={80}
            step={5}
            display={fmt0(scale.storesPerStreet)}
            onChange={(v) => patchScale({ storesPerStreet: v })}
          />
          <Dial
            label={c.s_newStreets}
            assumption
            value={scale.streetsPerYear}
            min={1}
            max={10}
            step={1}
            display={fmt0(scale.streetsPerYear)}
            onChange={(v) => patchScale({ streetsPerYear: v })}
          />
          <Dial
            label={c.s_churn}
            hint={c.s_churn_h}
            assumption
            value={scale.annualChurn}
            min={0}
            max={0.4}
            step={0.02}
            display={Math.round(scale.annualChurn * 100) + "%"}
            onChange={(v) => patchScale({ annualChurn: v })}
          />
          <Dial
            label={c.s_years}
            assumption
            value={scale.years}
            min={3}
            max={7}
            step={1}
            display={fmt0(scale.years) + c.unit_yrs}
            onChange={(v) => patchScale({ years: v })}
          />
        </div>
      </section>

      {/* moat */}
      <section className="beat">
        <p className="beat-eye">{ti.moat_eyebrow}</p>
        <h2 className="beat-h">{ti.moat_title}</h2>
        <div className="moat-grid">
          <div className="moat-cell">
            <div className="moat-val moat-rent">{ti.moat_a_val}</div>
            <div className="moat-lab">{ti.moat_a_lab}</div>
            <div className="moat-sub">{ti.moat_a_sub}</div>
          </div>
          <div className="moat-cell">
            <div className="moat-val fig-accent">{ti.moat_b_val}</div>
            <div className="moat-lab">{ti.moat_b_lab}</div>
            <div className="moat-sub">{ti.moat_b_sub}</div>
          </div>
        </div>
        <p className="lead" style={{ marginTop: 18 }}>
          {ti.moat_body}
        </p>
      </section>

      {/* competition — the moat under attack (promoted from advanced) */}
      <Competition result={r} />

      {/* scenarios — sensitivity */}
      <section className="beat">
        <div className="scen-top">
          <div>
            <p className="beat-eye">{ti.scen_eyebrow}</p>
            <h2 className="beat-h">{ti.scen_title}</h2>
          </div>
          <div className="scen-big">{ti.scen_big(fmtX(r.dollarReturn))}</div>
        </div>
        <div className="scen-btns">
          <button
            type="button"
            data-on={scen === "low"}
            onClick={() => runScenario("low")}
          >
            {ti.scen_bear}
          </button>
          <button
            type="button"
            data-on={scen === "base"}
            onClick={() => runScenario("base")}
          >
            {ti.scen_base}
          </button>
          <button
            type="button"
            data-on={scen === "high"}
            onClick={() => runScenario("high")}
          >
            {ti.scen_bull}
          </button>
        </div>
        <p className="scen-hint">{ti.scen_hint}</p>
        <p className="scen-read">
          {ti.scen_read(
            inputs.revisitsPerCustomer.toFixed(1),
            fmtPct(inputs.incFirst, 0),
            fmtPct(inputs.incRevisit, 0),
          )}
        </p>
      </section>

      {/* viral surge (promoted from advanced) */}
      <ViralSpike />

      {/* advanced: deep stress tests only */}
      <section className="beat adv-section">
        <button
          type="button"
          className="adv-toggle2"
          data-open={adv}
          onClick={() => setAdv((v) => !v)}
        >
          <span className="adv-tt">
            <span className="adv-t">{tt.advTitle}</span>
            <span className="adv-d">{tt.advSub}</span>
          </span>
          <span className="cat-chev">{adv ? "−" : "+"}</span>
        </button>
        {adv && (
          <div className="adv-body">
            <StressLab />
            <Fraud result={r} />
          </div>
        )}
      </section>
    </>
  );
}

function KStat({
  n,
  l,
  accent,
  hint,
}: {
  n: string;
  l: string;
  accent?: boolean;
  hint?: string;
}) {
  return (
    <div title={hint}>
      <div className={"kstat-num" + (accent ? " fig-accent" : "")}>{n}</div>
      <div className="kstat-lab">{l}</div>
    </div>
  );
}
