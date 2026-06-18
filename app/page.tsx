"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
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

// A coherent line-glyph family for the glass dock (stroke = currentColor):
// a friendly storefront, an upward growth line, a twin sparkle.
const MODE_ICON: Record<Mode, ReactNode> = {
  merchant: (
    <>
      <path d="M3.2 10.4 5 5.6h14l1.8 4.8Z" />
      <path d="M5 10.4V19.5h14v-9.1" />
      <path d="M9.8 19.5v-5.1h4.4v5.1" />
    </>
  ),
  investor: (
    <>
      <path d="M4 15.4 9 10.4l3.4 3.4L20 6.4" />
      <path d="M15.4 6.4H20v4.6" />
    </>
  ),
  creator: (
    <>
      <path d="M11.5 3.2c.36 3.4 1.9 4.94 5.3 5.3-3.4.36-4.94 1.9-5.3 5.3-.36-3.4-1.9-4.94-5.3-5.3 3.4-.36 4.94-1.9 5.3-5.3Z" />
      <path d="M17.7 14c.2 1.55.95 2.3 2.5 2.5-1.55.2-2.3.95-2.5 2.5-.2-1.55-.95-2.3-2.5-2.5 1.55-.2 2.3-.95 2.5-2.5Z" />
    </>
  ),
};

export default function Page() {
  const { mode, lang, inputs, budgetOn, setMode, setLang, reset } = useModel();
  const [copied, setCopied] = useState(false);

  // sliding glass pill: instant on first paint, glides on subsequent switches
  const dockRef = useRef<HTMLElement>(null);
  const [pill, setPill] = useState({ left: 0, width: 0, shown: false });
  const [glide, setGlide] = useState(false);
  useEffect(() => {
    const dock = dockRef.current;
    if (!dock) return;
    const measure = () => {
      const on = dock.querySelector<HTMLElement>('.dock-btn[data-on="true"]');
      if (on)
        setPill({ left: on.offsetLeft, width: on.offsetWidth, shown: true });
    };
    measure();
    // enable the glide only after the first position is committed
    const r = requestAnimationFrame(() =>
      requestAnimationFrame(() => setGlide(true)),
    );
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(r);
      window.removeEventListener("resize", measure);
    };
  }, []);
  useEffect(() => {
    const on = dockRef.current?.querySelector<HTMLElement>(
      '.dock-btn[data-on="true"]',
    );
    if (on)
      setPill((p) => ({
        ...p,
        left: on.offsetLeft,
        width: on.offsetWidth,
        shown: true,
      }));
  }, [mode, lang]);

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

      {/* iOS-26 Liquid Glass dock — the audience switcher, bottom-centre */}
      <nav
        ref={dockRef}
        className="glass-dock"
        data-glide={glide}
        aria-label={lang === "en" ? "Views" : "视角"}
      >
        <span className="dock-sheen" aria-hidden="true" />
        <span
          className="dock-pill"
          aria-hidden="true"
          style={{
            transform: `translateX(${pill.left}px)`,
            width: pill.width,
            opacity: pill.shown ? 1 : 0,
          }}
        />
        {MODES.map((m) => (
          <button
            key={m}
            type="button"
            className="dock-btn"
            data-on={m === mode}
            onClick={() => setMode(m)}
            aria-pressed={m === mode}
          >
            <svg
              className="dock-ico"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {MODE_ICON[m]}
            </svg>
            <span className="dock-lab">{t.aud[m]}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
