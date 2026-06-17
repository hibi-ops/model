"use client";

import { useState } from "react";
import { useModel } from "@/lib/store";
import type { ModelResult } from "@/lib/model/types";
import { STR } from "@/lib/i18n";
import { fmtMoney, fmtPct } from "@/lib/format";
import { projectCompetition } from "@/lib/model/competition";
import { Dial } from "./ui";

export default function Competition({ result: r }: { result: ModelResult }) {
  const { lang } = useModel();
  const t = STR[lang].comp;
  const [gap, setGap] = useState(0.3);
  const [loyalty, setLoyalty] = useState(0.6);

  const c = projectCompetition(r.hibiRevenue, r.gmv, gap, loyalty);

  return (
    <section className="beat">
      <p className="beat-eye">{t.eyebrow}</p>
      <h2 className="beat-h">{t.title}</h2>
      <p className="lead" style={{ marginTop: 10 }}>
        {t.defect(fmtPct(c.defectShare, 0))}
      </p>

      <div className="comp">
        <div className={"comp-opt" + (c.better === "hold" ? " comp-win" : "")}>
          <div className="comp-name">{t.hold}</div>
          <div className="comp-num">{fmtMoney(c.holdRevenue)}</div>
          <div className="comp-sub">{t.holdSub}</div>
        </div>
        <div className={"comp-opt" + (c.better === "match" ? " comp-win" : "")}>
          <div className="comp-name">{t.match}</div>
          <div className="comp-num">{fmtMoney(c.matchRevenue)}</div>
          <div className="comp-sub">{t.matchSub}</div>
        </div>
      </div>

      <p className="note">{t.burn(fmtMoney(c.competitorBurn))}</p>
      <p className="fraud-note">{t.moat}</p>

      <div className="dial-inline" style={{ maxWidth: 380 }}>
        <Dial
          label={t.gap}
          value={gap}
          min={0}
          max={0.5}
          step={0.05}
          display={fmtPct(gap, 0)}
          onChange={setGap}
        />
        <Dial
          label={t.loyalty}
          value={loyalty}
          min={0}
          max={1}
          step={0.05}
          display={fmtPct(loyalty, 0)}
          onChange={setLoyalty}
        />
      </div>
    </section>
  );
}
