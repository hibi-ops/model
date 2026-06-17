"use client";

import { useModel } from "@/lib/store";
import type { ModelResult } from "@/lib/model/types";
import { creatorCustomersNeeded } from "@/lib/model/engine";
import { projectViral } from "@/lib/model/viral";
import { STR } from "@/lib/i18n";
import { fmtMoney, fmt0, fmtPct } from "@/lib/format";
import { Dial } from "./ui";

export default function Creator({ result: r }: { result: ModelResult }) {
  const { lang, inputs, creatorStores, creatorTarget, setCreator } = useModel();
  const t = STR[lang].creator;
  const c = STR[lang].ctl;

  const perShop = r.creatorRevenue; // one shop's month, paid over 90 days
  const perShopIncr = r.creatorRevenueIncremental;
  const up = r.rows[0]?.creatorRevenue ?? 0;
  const tail = Math.max(0, perShop - up);
  const sum = Math.max(perShop, 0.01);
  const monthly = perShop * creatorStores;
  const monthlyIncr = perShopIncr * creatorStores;
  const need = creatorCustomersNeeded(r, creatorTarget);
  const needN = Number.isFinite(need) ? Math.ceil(need) : 0;

  // the per-customer "ding": a creator's cut on one first visit
  const firstCut =
    inputs.takeCurve[0] * inputs.avgCheck * inputs.poolSplitCreatorFirst;
  // first visits a single post drives, through the funnel
  const firstPerPost =
    inputs.reachPerPost * inputs.claimRate * inputs.claimToFirstVisit;

  // "if a post pops" — one viral post's creator income over the 60 days after
  const vir = projectViral(inputs, {
    spikeMult: 20,
    spikeDay: 5,
    capsOn: false,
    days: 60,
  });
  const viralIncome = vir.series.reduce((s, d) => s + d.creatorIncome, 0);

  return (
    <>
      {/* BEAT 1 — your cut */}
      <section className="beat">
        <p className="hero-lead">{t.promise}</p>
        <p className="beat-eye" style={{ marginTop: 26 }}>
          {t.cut_eyebrow}
        </p>
        <p className="lead" style={{ marginTop: 6 }}>
          {t.cut_lead}
        </p>
        <div className="stat-num fig-accent" style={{ marginTop: 16 }}>
          {fmtMoney(firstCut)}
        </div>
        <p className="stat-cap">{t.cut_unit}</p>
        <p className="cre-percust">
          {t.per_cust(fmtMoney(inputs.avgCheck), fmtMoney(firstCut))}
        </p>
        <p className="cre-indtag">{t.ind_tag(fmtMoney(inputs.avgCheck))}</p>
      </section>

      {/* BEAT 2 — one shop, one month */}
      <section className="beat">
        <p className="beat-eye">{t.hero_pre}</p>
        <div className="stat-num fig-accent" style={{ marginTop: 8 }}>
          {fmtMoney(perShop)}
        </div>
        <p className="stat-cap">{t.hero_post}</p>
        <p className="note" style={{ marginTop: 14 }}>
          {t.tail_why}
        </p>

        <div className="cre-break">
          <div className="cre-seg">
            <div className="cre-seg-num">{fmtMoney(up)}</div>
            <div
              className="cre-seg-bar"
              style={{
                width: (up / sum) * 100 + "%",
                background: "var(--accent)",
              }}
            />
            <div className="cre-seg-lab">{t.up}</div>
          </div>
          <div className="cre-seg">
            <div className="cre-seg-num">{fmtMoney(tail)}</div>
            <div
              className="cre-seg-bar"
              style={{
                width: (tail / sum) * 100 + "%",
                background:
                  "color-mix(in srgb, var(--accent) 45%, var(--mist))",
              }}
            />
            <div className="cre-seg-lab">{t.tail}</div>
          </div>
        </div>
        <p className="cre-segtotal">{t.seg_total(fmtMoney(perShop))}</p>
      </section>

      {/* BEAT 3 — across every shop */}
      <section className="beat">
        <p className="beat-eye">{t.m_eyebrow}</p>
        <p className="lead">{t.m_pre(creatorStores)}</p>
        <div className="stat-num fig-accent" style={{ marginTop: 8 }}>
          {fmtMoney(monthly)}
        </div>
        <p className="stat-cap">{t.m_unit}</p>
        <p className="cre-incr">{t.m_incr(fmtMoney(monthlyIncr))}</p>
        <div className="dial-inline" style={{ maxWidth: 380, marginTop: 22 }}>
          <Dial
            label={c.c_stores}
            subhint={t.stores_note}
            value={creatorStores}
            min={1}
            max={30}
            step={1}
            display={fmt0(creatorStores)}
            onChange={(v) => setCreator({ creatorStores: v })}
          />
        </div>
      </section>

      {/* BEAT 4 — hit a target */}
      <section className="beat">
        <p className="beat-eye">{t.reality_eyebrow}</p>
        <h2 className="beat-h">{t.reality(fmtMoney(creatorTarget), needN)}</h2>
        <p className="lead" style={{ marginTop: 14 }}>
          {t.reality_sub}
        </p>
        <p className="cre-bridge">{t.reality_bridge(fmtMoney(monthly))}</p>
        <p className="cre-funnel">
          {t.funnel(
            fmt0(inputs.reachPerPost),
            fmtPct(inputs.claimRate, 1),
            fmtPct(inputs.claimToFirstVisit, 0),
            fmt0(firstPerPost),
          )}
        </p>
        <p className="note">{t.reality_lever}</p>
        <div className="dial-inline" style={{ maxWidth: 380 }}>
          <Dial
            label={c.c_target}
            value={creatorTarget}
            min={100}
            max={5000}
            step={50}
            display={fmtMoney(creatorTarget)}
            onChange={(v) => setCreator({ creatorTarget: v })}
          />
        </div>
      </section>

      {/* BEAT 5 — if a post pops (read-only illustration) */}
      <section className="beat">
        <p className="beat-eye">{t.vir_eyebrow}</p>
        <p className="lead">{t.vir_pre(20)}</p>
        <div className="stat-num fig-accent" style={{ marginTop: 8 }}>
          {fmtMoney(viralIncome)}
        </div>
        <p className="stat-cap">{t.vir_earn}</p>
        <p className="note">{t.vir_sub}</p>
      </section>
    </>
  );
}
