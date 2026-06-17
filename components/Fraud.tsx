"use client";

import { useState } from "react";
import { useModel } from "@/lib/store";
import type { ModelResult } from "@/lib/model/types";
import { STR } from "@/lib/i18n";
import { fmt0, fmtMoney, fmtPct } from "@/lib/format";
import { projectFraud } from "@/lib/model/fraud";
import { Dial } from "./ui";

export default function Fraud({ result: r }: { result: ModelResult }) {
  const { lang } = useModel();
  const t = STR[lang].fraud;
  const [rate, setRate] = useState(0.15);
  const [catchR, setCatchR] = useState(0.85);

  const f = projectFraud(
    r.newCustomers,
    r.rows[0]?.merchantCost ?? 0,
    r.merchantTotalCost,
    rate,
    catchR,
  );
  const total = Math.max(f.attempts, 0.01);

  return (
    <section className="beat">
      <p className="beat-eye">{t.eyebrow}</p>
      <h2 className="beat-h">{t.title}</h2>

      <div className="fraud-bar">
        <span
          className="fraud-caught"
          style={{ width: (f.caught / total) * 100 + "%" }}
        />
        <span
          className="fraud-leaked"
          style={{ width: (f.leaked / total) * 100 + "%" }}
        />
      </div>
      <div className="fraud-stats">
        <div>
          <span className="fraud-num">{fmt0(f.attempts)}</span>
          <span className="fraud-lab">{t.attempts}</span>
        </div>
        <div>
          <span className="fraud-num n-pos">{fmt0(f.caught)}</span>
          <span className="fraud-lab">{t.caught}</span>
        </div>
        <div>
          <span className="fraud-num n-neg">{fmt0(f.leaked)}</span>
          <span className="fraud-lab">{t.leaked}</span>
        </div>
      </div>
      <p className="read">{STR[lang].read.fraud}</p>

      <p className="lead" style={{ marginTop: 18 }}>
        {t.leak(fmtMoney(f.leakedCost), fmtPct(f.leakageRate))} ·{" "}
        {t.saved(fmtMoney(f.saved))}
      </p>

      <p className="fraud-note">{t.structural}</p>

      <div className="dial-inline" style={{ maxWidth: 380 }}>
        <Dial
          label={t.rate}
          value={rate}
          min={0}
          max={0.4}
          step={0.01}
          display={fmtPct(rate, 0)}
          onChange={setRate}
        />
        <Dial
          label={t.catch}
          value={catchR}
          min={0.5}
          max={0.99}
          step={0.01}
          display={fmtPct(catchR, 0)}
          onChange={setCatchR}
        />
      </div>
    </section>
  );
}
