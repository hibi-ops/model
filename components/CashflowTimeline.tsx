"use client";

import { useModel } from "@/lib/store";
import type { ModelResult } from "@/lib/model/types";
import { projectCashflow } from "@/lib/model/cashflow";
import { STR } from "@/lib/i18n";
import { fmtMoney } from "@/lib/format";

export default function CashflowTimeline({ result }: { result: ModelResult }) {
  const { lang, inputs } = useModel();
  const t = STR[lang].flow;
  const flow = projectCashflow(result, inputs.passWindowDays);
  const max = Math.max(...flow.map((w) => w.merchantCost), 0.01);

  return (
    <section className="beat">
      <p className="beat-eye">{t.eyebrow}</p>
      <h2 className="beat-h">{t.title(inputs.passWindowDays)}</h2>
      <div className="flow">
        {flow.map((w) => (
          <div
            className="flow-col"
            key={w.week}
            title={`${t.wk(w.week)} · ${fmtMoney(w.merchantCost)}`}
          >
            <span
              className="flow-bar"
              style={{ height: (w.merchantCost / max) * 100 + "%" }}
            />
          </div>
        ))}
      </div>
      <div className="flow-axis">
        <span>{t.wk(1)}</span>
        <span>{t.wk(flow.length)}</span>
      </div>
      <p className="note">{t.sub}</p>
    </section>
  );
}
