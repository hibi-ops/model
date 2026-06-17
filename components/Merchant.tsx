"use client";

import { useModel } from "@/lib/store";
import type { ModelResult, VisitRow } from "@/lib/model/types";
import { STR } from "@/lib/i18n";
import { fmtMoney, fmt0, fmtPct } from "@/lib/format";
import { traditionalChannels } from "@/lib/model/compare";
import Waterfall from "./Waterfall";
import OfferControl from "./OfferControl";
import Fraud from "./Fraud";

export default function Merchant({ result: r }: { result: ModelResult }) {
  const { lang, inputs, clickToVisit } = useModel();
  const t = STR[lang].merchant;
  const tv = STR[lang].vs;
  const tg = STR[lang].groupon;

  const call =
    r.breakevenVisit == null
      ? t.call_never
      : r.breakevenVisit === 1
        ? t.call_one
        : t.call_more(r.breakevenVisit);

  const maxAbs = Math.max(
    ...r.rows.map((x) =>
      Math.max(
        Math.abs(x.cumPerCustomerNet),
        Math.abs(x.cumPerCustomerNetIncremental),
      ),
    ),
    0.01,
  );

  // Instagram-ads comparison — low end tracks the Investor tab's click-to-visit
  // assumption; high end keeps the optimistic 12% ceiling.
  const budget = r.merchantTotalCost;
  const igCpc =
    traditionalChannels(budget, clickToVisit).find((c) => c.key === "ig")
      ?.cpc ?? 3.35;
  const low = (budget / igCpc) * clickToVisit;
  const high = (budget / igCpc) * Math.max(0.12, clickToVisit);

  return (
    <>
      {/* promise + payback hero */}
      <section className="beat">
        <p className="beat-eye">{t.eyebrow}</p>
        <p className="hero-lead">{t.lead}</p>
        <div className="stat-num" style={{ marginTop: 22 }}>
          {fmtMoney(r.firstCostPerNew)}
        </div>
        <p className="stat-cap">{t.allInCap}</p>
        <p className="hero-caption">{call}</p>
        <p className="merchant-basis">
          {t.basis(fmtMoney(r.merchantTotalCost), fmt0(r.newCustomers))}
        </p>
      </section>

      <OfferControl />

      {/* the month, visit by visit */}
      <section className="beat">
        <p className="beat-eye">{t.ledger_eyebrow}</p>
        <h2 className="beat-h">{t.ledger_title}</h2>
        <Ladder rows={r.rows} maxAbs={maxAbs} t={t} />
        <p className="bk-call">{call}</p>
        <p className="read">{STR[lang].read.ladder}</p>

        <p className="beat-eye" style={{ margin: "30px 0 16px" }}>
          {t.month_eyebrow}
        </p>
        <Waterfall result={r} />
        <p className="read">{STR[lang].read.waterfall}</p>
      </section>

      {/* why it beats ads — Groupon first, then paid ads */}
      <section className="beat">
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

        <p className="beat-eye" style={{ margin: "34px 0 16px" }}>
          {tv.eyebrow}
        </p>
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
      </section>

      {/* advanced — the honest "only customers we truly brought" view + fraud */}
      <details className="merchant-adv">
        <summary>
          <span className="adv-tt">
            <span className="adv-t">{t.adv_t}</span>
            <span className="adv-d">{t.adv_d}</span>
          </span>
        </summary>
        <div className="adv-body">
          <section className="beat">
            <div className="bk-legend">
              <span>
                <i className="bk-key bk-key-full" />
                {t.ledger_full}
              </span>
              <span>
                <i className="bk-key bk-key-incr" />
                {t.ledger_incr}
              </span>
            </div>
            <Ladder rows={r.rows} maxAbs={maxAbs} t={t} showIncr />
            <p className="bk-incr-call">
              {t.bk_incr(r.breakevenVisitIncremental)}
            </p>
          </section>
          <Fraud result={r} />
        </div>
      </details>
    </>
  );
}

function Ladder({
  rows,
  maxAbs,
  t,
  showIncr,
}: {
  rows: VisitRow[];
  maxAbs: number;
  t: { visit: (n: number) => string; soFar: (v: string) => string };
  showIncr?: boolean;
}) {
  return (
    <div className="bk">
      {rows.map((row) => {
        const v = row.cumPerCustomerNet;
        const vi = row.cumPerCustomerNetIncremental;
        const w = (Math.abs(v) / maxAbs) * 50;
        const wi = (Math.abs(vi) / maxAbs) * 50;
        const pos = v >= 0;
        const posi = vi >= 0;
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
              {showIncr && (
                <span
                  className="bk-fill bk-incr"
                  style={
                    posi
                      ? { left: "50%", width: wi + "%" }
                      : { right: "50%", width: wi + "%" }
                  }
                />
              )}
            </span>
            <span className="bk-vals">
              <span
                className="bk-val"
                style={{ color: pos ? "var(--accent)" : "var(--neg)" }}
              >
                {t.soFar(fmtMoney(v))}
              </span>
              {showIncr && <span className="bk-val-incr">{fmtMoney(vi)}</span>}
            </span>
          </div>
        );
      })}
    </div>
  );
}
