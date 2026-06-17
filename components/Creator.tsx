"use client";

import { useModel } from "@/lib/store";
import type { ModelResult } from "@/lib/model/types";
import { creatorCustomersNeeded } from "@/lib/model/engine";
import { STR } from "@/lib/i18n";
import { fmtMoney, fmt0 } from "@/lib/format";
import { Dial } from "./ui";

export default function Creator({ result: r }: { result: ModelResult }) {
  const { lang, creatorStores, creatorTarget, setCreator } = useModel();
  const t = STR[lang].creator;
  const c = STR[lang].ctl;

  const perShop = r.creatorRevenue; // a creator's take from one shop's month
  const up = r.rows[0]?.creatorRevenue ?? 0;
  const tail = Math.max(0, perShop - up);
  const sum = Math.max(perShop, 0.01);
  const monthly = perShop * creatorStores;
  const need = creatorCustomersNeeded(r, creatorTarget);
  const needN = Number.isFinite(need) ? Math.ceil(need) : 0;

  return (
    <>
      <section className="beat">
        <p className="beat-eye">{t.eyebrow}</p>
        <p className="lead">{t.hero_pre}</p>
        <div className="stat-num fig-accent" style={{ marginTop: 8 }}>
          {fmtMoney(perShop)}
        </div>
        {t.hero_post && <p className="stat-cap">{t.hero_post}</p>}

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
      </section>

      <section className="beat">
        <p className="cre-stores">
          {lang === "en" ? (
            <>
              Post for <b>{fmt0(creatorStores)}</b> shops →{" "}
              <b>{fmtMoney(monthly)}</b> a month
            </>
          ) : (
            <>
              接 <b>{fmt0(creatorStores)}</b> 家店 → 月入{" "}
              <b>{fmtMoney(monthly)}</b>
            </>
          )}
        </p>
        <div className="dial-inline" style={{ maxWidth: 380 }}>
          <Dial
            label={c.c_stores}
            value={creatorStores}
            min={1}
            max={12}
            step={1}
            display={fmt0(creatorStores)}
            onChange={(v) => setCreator({ creatorStores: v })}
          />
        </div>
      </section>

      <section className="beat">
        <p className="beat-eye">{t.reality_eyebrow}</p>
        <h2 className="beat-h">{t.reality(fmtMoney(creatorTarget), needN)}</h2>
        <p className="lead" style={{ marginTop: 14 }}>
          {t.reality_sub}
        </p>
        <div className="dial-inline" style={{ maxWidth: 380 }}>
          <Dial
            label={c.c_target}
            value={creatorTarget}
            min={100}
            max={2000}
            step={50}
            display={fmtMoney(creatorTarget)}
            onChange={(v) => setCreator({ creatorTarget: v })}
          />
        </div>
      </section>
    </>
  );
}
