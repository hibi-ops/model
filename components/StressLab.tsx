"use client";

import { useMemo } from "react";
import { useModel } from "@/lib/store";
import { STR } from "@/lib/i18n";
import { fmtX } from "@/lib/format";
import { runMonteCarlo, tornado } from "@/lib/model/montecarlo";

export default function StressLab() {
  const { lang, inputs } = useModel();
  const t = STR[lang].stress as Record<string, string>;
  const tr = STR[lang].read;
  const mc = useMemo(() => runMonteCarlo(inputs, 500), [inputs]);
  const torn = useMemo(() => tornado(inputs), [inputs]);

  const lo = mc.min;
  const span = Math.max(mc.max - lo, 0.001);
  const pos = (v: number) => ((v - lo) / span) * 100;

  const tLo = Math.min(...torn.map((b) => b.low));
  const tSpan = Math.max(Math.max(...torn.map((b) => b.high)) - tLo, 0.001);

  return (
    <section className="beat">
      <p className="beat-eye">{t.eyebrow}</p>
      <h2 className="beat-h">{t.title}</h2>
      <p className="lead" style={{ marginTop: 10 }}>
        {t.sub}
      </p>

      <div className="dist-track">
        <span
          className="dist-band"
          style={{
            left: pos(mc.p10) + "%",
            width: pos(mc.p90) - pos(mc.p10) + "%",
          }}
        />
        <span className="dist-mark" style={{ left: pos(mc.p50) + "%" }} />
      </div>
      <div className="dist-stats">
        <div>
          <div className="dist-num">{fmtX(mc.p10)}</div>
          <div className="dist-lab">{t.p10}</div>
        </div>
        <div>
          <div className="dist-num fig-accent">{fmtX(mc.p50)}</div>
          <div className="dist-lab">{t.p50}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div className="dist-num">{fmtX(mc.p90)}</div>
          <div className="dist-lab">{t.p90}</div>
        </div>
      </div>
      <p className="read">{tr.dist}</p>

      <p className="beat-eye" style={{ margin: "30px 0 14px" }}>
        {t.tornado}
      </p>
      <p className="read" style={{ marginTop: 0, marginBottom: 14 }}>
        {tr.tornado}
      </p>
      <div className="torn">
        {torn.map((b) => {
          const l = ((b.low - tLo) / tSpan) * 100;
          const w = ((b.high - b.low) / tSpan) * 100;
          return (
            <div className="torn-row" key={b.key}>
              <span className="torn-lab">{t["v_" + b.key]}</span>
              <span className="torn-track">
                <span
                  className="torn-bar"
                  style={{
                    left: Math.min(l, 100 - Math.max(w, 1.5)) + "%",
                    width: Math.max(w, 1.5) + "%",
                  }}
                />
              </span>
              <span className="torn-v">
                {fmtX(b.low)}–{fmtX(b.high)}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
