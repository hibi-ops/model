"use client";

import { useState } from "react";
import { useModel } from "@/lib/store";
import { STR } from "@/lib/i18n";
import { fmtMoney, fmt0 } from "@/lib/format";
import { resolveNewCustomers } from "@/lib/model/engine";
import { projectViral } from "@/lib/model/viral";
import { Dial } from "./ui";

const SPIKE_DAY = 7;
const DAYS = 45;

export default function ViralSpike() {
  const { lang, inputs } = useModel();
  const t = STR[lang].viral;
  const [spikeMult, setSpikeMult] = useState(20);
  const [capsOn, setCapsOn] = useState(false);

  // make sure a budget exists so caps visibly bite during the spike
  const monthlyNew = resolveNewCustomers(inputs);
  const firstCostApprox =
    inputs.takeCurve[0] * inputs.avgCheck + inputs.discountCurve[0];
  const demoBudget =
    inputs.budgetCap ??
    Math.max(50, Math.round(monthlyNew * firstCostApprox * 0.5));

  const v = projectViral(
    { ...inputs, budgetCap: demoBudget },
    { spikeMult, spikeDay: SPIKE_DAY, capsOn, days: DAYS },
  );

  const maxTotal = Math.max(
    ...v.series.map((d) => d.first + d.revisits + d.turnedAway),
    0.01,
  );
  const dayOf = v.series[v.spikeIdx];
  // the tail = everything that keeps coming after the spike
  const after = v.series.slice(v.spikeIdx + 1);
  const tailRevisits = after.reduce((a, d) => a + d.revisits, 0);
  const tailCreator = after.reduce((a, d) => a + d.creatorIncome, 0);

  return (
    <section className="beat">
      <p className="beat-eye">{t.eyebrow}</p>
      <h2 className="beat-h">{t.title}</h2>
      <p className="lead" style={{ marginTop: 10 }}>
        {t.sub(spikeMult, SPIKE_DAY + 1)}
      </p>

      <div className="viral-chart">
        {v.series.map((d, i) => (
          <div
            className="viral-col"
            key={i}
            data-spike={i === v.spikeIdx}
            title={`Day ${d.day + 1} · ${fmt0(d.first)} ${t.first} · ${fmt0(d.revisits)} ${t.revisits}`}
          >
            <span
              className="viral-seg viral-turn"
              style={{ height: (d.turnedAway / maxTotal) * 100 + "%" }}
            />
            <span
              className="viral-seg viral-first"
              style={{ height: (d.first / maxTotal) * 100 + "%" }}
            />
            <span
              className="viral-seg viral-rev"
              style={{ height: (d.revisits / maxTotal) * 100 + "%" }}
            />
          </div>
        ))}
      </div>
      <div className="viral-legend">
        <span>
          <i className="dot viral-first" />
          {t.first}
        </span>
        <span>
          <i className="dot viral-rev" />
          {t.revisits}
        </span>
        {capsOn && v.totalTurnedAway > 0.5 && (
          <span>
            <i className="dot viral-turn" />
            {t.turned(fmt0(v.totalTurnedAway))}
          </span>
        )}
      </div>
      <p className="read">{STR[lang].read.viral}</p>

      <div className="viral-compare">
        <div>
          <div className="viral-when">{t.dayOf}</div>
          <div className="viral-fig">
            {fmt0(dayOf.first)} <span className="viral-unit">{t.first}</span>
          </div>
          <div className="viral-sub2">{fmtMoney(dayOf.merchantSpend)}</div>
        </div>
        <div>
          <div className="viral-when">{t.day30}</div>
          <div className="viral-fig fig-accent">
            {fmt0(tailRevisits)}{" "}
            <span className="viral-unit">{t.revisits}</span>
          </div>
          <div className="viral-sub2">
            {lang === "en" ? "Creator income " : "创作者收入 "}
            {fmtMoney(tailCreator)}
          </div>
        </div>
      </div>

      <div className="dial-inline" style={{ maxWidth: 380 }}>
        <Dial
          label={t.spike}
          value={spikeMult}
          min={5}
          max={50}
          step={5}
          display={"×" + spikeMult}
          onChange={setSpikeMult}
        />
        <label className="toggle-row">
          <input
            type="checkbox"
            checked={capsOn}
            onChange={(e) => setCapsOn(e.target.checked)}
          />
          <span>{t.caps}</span>
        </label>
      </div>
      <p className="note">{t.note}</p>
    </section>
  );
}
