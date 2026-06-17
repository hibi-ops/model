"use client";

import { useModel } from "@/lib/store";
import type { ModelResult } from "@/lib/model/types";
import { STR } from "@/lib/i18n";
import { fmtMoney, fmt0, fmtPct } from "@/lib/format";
import { traditionalChannels } from "@/lib/model/compare";
import Waterfall from "./Waterfall";
import CashflowTimeline from "./CashflowTimeline";

export default function Merchant({ result: r }: { result: ModelResult }) {
  const { lang, inputs } = useModel();
  const t = STR[lang].merchant;
  const tv = STR[lang].vs;
  const tg = STR[lang].groupon;

  const per = r.newCustomers > 0 ? r.merchantTotalCost / r.newCustomers : 0;
  const bk = r.breakevenVisit;
  const caption =
    bk == null
      ? t.bk_never
      : bk === 1
        ? t.bk_one(fmtMoney(per))
        : t.bk_more(fmtMoney(per), bk);
  const call =
    bk == null ? t.call_never : bk === 1 ? t.call_one : t.call_more(bk);

  const maxAbs = Math.max(
    ...r.rows.map((x) => Math.abs(x.cumPerCustomerNet)),
    0.01,
  );

  const budget = r.merchantTotalCost;
  const igCpc =
    traditionalChannels(budget, 0.03).find((c) => c.key === "ig")?.cpc ?? 3.35;
  const low = (budget / igCpc) * 0.03;
  const high = (budget / igCpc) * 0.12;

  return (
    <>
      <section className="beat">
        <p className="beat-eye">{t.eyebrow}</p>
        <div className="stats">
          <div>
            <div className="stat-num">{fmtMoney(r.merchantTotalCost)}</div>
            <div className="stat-cap">{t.spent}</div>
          </div>
          <div>
            <div className="stat-num fig-accent">{fmt0(r.newCustomers)}</div>
            <div className="stat-cap">{t.gotNew}</div>
          </div>
        </div>
        <p className="hero-caption">{caption}</p>
      </section>

      <section className="beat">
        <p className="beat-eye">{t.ledger_eyebrow}</p>
        <h2 className="beat-h">{t.ledger_title}</h2>
        <div className="bk">
          {r.rows.map((row) => {
            const v = row.cumPerCustomerNet;
            const w = (Math.abs(v) / maxAbs) * 50;
            const pos = v >= 0;
            return (
              <div className="bk-row" key={row.visit}>
                <span className="bk-label">{t.visit(row.visit)}</span>
                <span className="bk-track">
                  <span className="bk-zero" />
                  <span
                    className={"bk-fill " + (pos ? "bk-pos" : "bk-neg")}
                    style={
                      pos
                        ? { left: "50%", width: w + "%" }
                        : { right: "50%", width: w + "%" }
                    }
                  />
                </span>
                <span
                  className="bk-val"
                  style={{ color: pos ? "var(--accent)" : "var(--neg)" }}
                >
                  {t.soFar(fmtMoney(v))}
                </span>
              </div>
            );
          })}
        </div>
        <p className="bk-call">{call}</p>

        <p className="beat-eye" style={{ margin: "30px 0 16px" }}>
          {t.month_eyebrow}
        </p>
        <Waterfall result={r} />
      </section>

      <CashflowTimeline result={r} />

      <section className="beat">
        <p className="beat-eye">{tv.eyebrow}</p>
        <h2 className="beat-h">{tv.title(fmtMoney(budget))}</h2>
        <div className="versus">
          <div className="vrow vrow-win">
            <div className="vrow-name">{tv.hibiName}</div>
            <div className="vrow-cap">{tv.hibiCap}</div>
            <div className="vrow-num">{tv.hibiUnit(fmt0(r.newCustomers))}</div>
          </div>
          <div className="vrow">
            <div className="vrow-name">{tv.adName}</div>
            <div className="vrow-cap">{tv.adCap}</div>
            <div className="vrow-num">{tv.adUnit(fmt0(low), fmt0(high))}</div>
          </div>
        </div>

        <div className="groupon">
          <p className="groupon-q">{tg.q}</p>
          <p className="groupon-line groupon-bad">{tg.bad}</p>
          <p className="groupon-line groupon-good">
            {tg.good(
              fmtPct(inputs.takeCurve[0], 0),
              fmtPct(inputs.takeCurve[1] ?? 0.1, 0),
              inputs.passWindowDays,
            )}
          </p>
        </div>
      </section>
    </>
  );
}
