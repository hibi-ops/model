"use client";

import { useModel } from "@/lib/store";
import type { ModelResult } from "@/lib/model/types";
import { STR } from "@/lib/i18n";
import { fmtMoney, fmt0, fmtPct, fmtX, fmtBig } from "@/lib/format";
import { projectScale, projectBand, type ScaleInputs } from "@/lib/model/scale";
import { traditionalChannels } from "@/lib/model/compare";
import { Dial } from "./ui";
import StressLab from "./StressLab";
import ViralSpike from "./ViralSpike";
import Fraud from "./Fraud";
import Competition from "./Competition";

export default function Investor({ result: r }: { result: ModelResult }) {
  const {
    lang,
    inputs,
    scale,
    patchScale,
    applyScenario,
    clickToVisit,
    setClickToVisit,
  } = useModel();
  const ti = STR[lang].investor;
  const ts = STR[lang].scale;
  const tv = STR[lang].vs;
  const c = STR[lang].ctl;

  // scaling
  const sc: ScaleInputs = {
    ...scale,
    perStoreHibiMonthly: r.hibiRevenue,
    perStoreGmvMonthly: r.gmv,
  };
  const mid = projectScale(sc);
  const low = projectBand(sc, "low");
  const high = projectBand(sc, "high");
  const lastMid = mid[mid.length - 1];
  const maxVal = Math.max(...high.map((y) => y.hibiAnnual), 1);

  // vs ads
  const budget = r.merchantTotalCost;
  const channels = traditionalChannels(budget, clickToVisit);
  const hibiCostPerVisit =
    r.newCustomers > 0 ? (r.rows[0]?.merchantCost ?? 0) / r.newCustomers : 0;
  const maxCost = Math.max(
    hibiCostPerVisit,
    ...channels.map((c2) => c2.costPerVisit),
    1,
  );

  return (
    <>
      <section className="beat">
        <div className="kstats">
          <KStat n={fmtMoney(r.gmv)} l={ti.k_gmv} hint={ti.k_gmv_h} />
          <KStat n={fmtMoney(r.hibiRevenue)} l={ti.k_hibi} accent />
          <KStat
            n={fmtPct(r.blendedTakePct)}
            l={ti.k_take}
            hint={ti.k_take_h}
          />
          <KStat n={fmtMoney(r.creatorRevenue)} l={ti.k_creator} />
        </div>
      </section>

      <section className="beat">
        <div className="scen-top">
          <div>
            <p className="beat-eye">{ti.scen_eyebrow}</p>
            <h2 className="beat-h">{ti.scen_title}</h2>
          </div>
          <div className="scen-big">{ti.scen_big(fmtX(r.dollarReturn))}</div>
        </div>
        <div className="scen-btns">
          <button type="button" onClick={() => applyScenario("low")}>
            {ti.scen_bear}
          </button>
          <button type="button" onClick={() => applyScenario("base")}>
            {ti.scen_base}
          </button>
          <button type="button" onClick={() => applyScenario("high")}>
            {ti.scen_bull}
          </button>
        </div>
        <p className="scen-read">
          {ti.scen_read(
            inputs.revisitsPerCustomer.toFixed(1),
            fmtPct(inputs.incFirst, 0),
            fmtPct(inputs.incRevisit, 0),
          )}
        </p>
      </section>

      <section className="beat">
        <p className="beat-eye">{ts.eyebrow}</p>
        <h2 className="beat-h">{ts.title}</h2>
        <p className="scale-headline">
          {ts.headline(
            lastMid.year,
            fmt0(lastMid.streets),
            fmt0(lastMid.activeStores),
            "",
          )}
          <span className="scale-hi">{fmtBig(lastMid.hibiAnnual)}</span>
          <span className="scale-range">
            {ts.range(
              fmtBig(low[low.length - 1].hibiAnnual),
              fmtBig(high[high.length - 1].hibiAnnual),
            )}
          </span>
        </p>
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
        <div className="dial-inline">
          <Dial
            label={c.s_perStreet}
            value={scale.storesPerStreet}
            min={10}
            max={80}
            step={5}
            display={fmt0(scale.storesPerStreet)}
            onChange={(v) => patchScale({ storesPerStreet: v })}
          />
          <Dial
            label={c.s_newStreets}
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
            value={scale.years}
            min={3}
            max={7}
            step={1}
            display={fmt0(scale.years) + c.unit_yrs}
            onChange={(v) => patchScale({ years: v })}
          />
        </div>
        <p className="note">{ts.note(Math.round(scale.rampFirstYear * 100))}</p>
      </section>

      <StressLab />

      <ViralSpike />

      <Fraud result={r} />

      <Competition result={r} />

      <section className="beat">
        <p className="beat-eye">{tv.inv_eyebrow}</p>
        <h2 className="beat-h">{tv.inv_title}</h2>
        <div className="dial-inline" style={{ maxWidth: 360 }}>
          <Dial
            label={tv.inv_dial}
            hint={tv.inv_dial_h}
            assumption
            value={clickToVisit}
            min={0.01}
            max={0.12}
            step={0.005}
            display={fmtPct(clickToVisit)}
            onChange={setClickToVisit}
          />
        </div>
        <div className="cbars">
          <CBar
            label="Hibi"
            value={hibiCostPerVisit}
            max={maxCost}
            tag={tv.tag_hibi}
            best
          />
          {channels.map((ch) => (
            <CBar
              key={ch.key}
              label={ch.label}
              value={ch.costPerVisit}
              max={maxCost}
              tag={tv.tag_ad}
            />
          ))}
        </div>
        <p className="note">{tv.inv_note(fmtMoney(budget))}</p>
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

function CBar({
  label,
  value,
  max,
  tag,
  best,
}: {
  label: string;
  value: number;
  max: number;
  tag: string;
  best?: boolean;
}) {
  const pct = Math.max(3, (value / max) * 100);
  return (
    <div className={"cbar" + (best ? " cbar-best" : "")}>
      <span className="cbar-l">{label}</span>
      <span className="cbar-track">
        <span className="cbar-fill" style={{ width: pct + "%" }} />
      </span>
      <span className="cbar-v">{fmtMoney(value)}</span>
      <span className="cbar-tag">{tag}</span>
    </div>
  );
}
