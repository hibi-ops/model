"use client";

import { useEffect, useMemo, useState } from "react";
import { useModel, windowToMaxVisits, type Mode } from "@/lib/store";
import { computeModel } from "@/lib/model/engine";
import { STR } from "@/lib/i18n";
import { fmt0 } from "@/lib/format";
import { buildShareUrl, loadFromHash } from "@/lib/share";
import Rail from "@/components/Rail";
import Wordmark from "@/components/Wordmark";
import Merchant from "@/components/Merchant";
import Investor from "@/components/Investor";
import Creator from "@/components/Creator";

const MODES: Mode[] = ["merchant", "investor", "creator"];

export default function Page() {
  const { mode, lang, inputs, budgetOn, setMode, setLang, reset } = useModel();
  const [copied, setCopied] = useState(false);

  // hydrate from a shared link on first load
  useEffect(() => {
    loadFromHash();
  }, []);

  const result = useMemo(
    () =>
      computeModel({
        ...inputs,
        maxVisitIndex: windowToMaxVisits(inputs.passWindowDays),
      }),
    [inputs],
  );
  const t = STR[lang];

  const share = async () => {
    const url = buildShareUrl();
    // put it in the address bar first — always shareable even if clipboard is blocked
    try {
      history.replaceState(null, "", url);
    } catch {
      /* ignore */
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      /* clipboard blocked (e.g. iframe) — URL bar still holds the link */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className={"mag aud-" + mode}>
      <header className="mast">
        <div className="mast-brand">
          <Wordmark className="mast-logo" />
          <span className="mast-tag">{t.tagline}</span>
        </div>
        <nav className="mast-nav">
          {MODES.map((m) => (
            <button
              key={m}
              type="button"
              className="tab"
              data-on={m === mode}
              onClick={() => setMode(m)}
            >
              <span className="tab-t">{t.aud[m]}</span>
              <span className="tab-sub">{t.audSub[m]}</span>
            </button>
          ))}
        </nav>
        <div className="mast-right">
          <button type="button" className="reset" onClick={share}>
            {copied
              ? lang === "en"
                ? "Copied ✓"
                : "已复制 ✓"
              : lang === "en"
                ? "Share"
                : "分享"}
          </button>
          <span className="lang">
            <button
              type="button"
              data-on={lang === "en"}
              onClick={() => setLang("en")}
            >
              EN
            </button>
            <span>/</span>
            <button
              type="button"
              data-on={lang === "zh"}
              onClick={() => setLang("zh")}
            >
              中
            </button>
          </span>
          <button type="button" className="reset" onClick={reset}>
            {t.reset}
          </button>
        </div>
      </header>

      {result.budgetCapped && budgetOn && (
        <div className="banner-warn">
          {t.budgetWarn(fmt0(result.newCustomers))}
        </div>
      )}

      <div className="spread">
        <Rail />
        <main className="story">
          {mode === "merchant" && <Merchant result={result} />}
          {mode === "investor" && <Investor result={result} />}
          {mode === "creator" && <Creator result={result} />}
          <p className="canon">{t.canon}</p>
        </main>
      </div>
    </div>
  );
}
