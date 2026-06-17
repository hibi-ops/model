"use client";

import { useModel } from "@/lib/store";
import type { ModelResult } from "@/lib/model/types";
import { STR } from "@/lib/i18n";
import { fmtMoney } from "@/lib/format";

// Visual P&L as a proper waterfall (SVG): customers' spend, stepped down by each
// cost, landing on what the merchant keeps. Connector lines tie each step to the
// next so the descent reads as one flow, not floating blocks.
export default function Waterfall({ result: r }: { result: ModelResult }) {
  const { lang } = useModel();
  const t = STR[lang].wf;

  const offer = r.rows.reduce((a, x) => a + x.discountCost, 0);
  const fee = r.rows.reduce((a, x) => a + x.paymentFee, 0);
  const cogs = r.gmv - r.grossMarginTotal;
  const cut = r.totalCommission;
  const net = r.netTotal;
  // y-domain spans from the lowest point (a loss dips below 0) up to gmv
  const loDomain = Math.min(0, net);
  const range = Math.max(r.gmv, 0.01) - loDomain;

  type Step = {
    label: string;
    val: number;
    before: number;
    after: number;
    kind: "total" | "down" | "keep";
  };
  const steps: Step[] = [
    { label: t.spent, val: r.gmv, before: 0, after: r.gmv, kind: "total" },
  ];
  let lvl = r.gmv;
  const add = (label: string, amt: number) => {
    steps.push({
      label,
      val: -amt,
      before: lvl,
      after: lvl - amt,
      kind: "down",
    });
    lvl -= amt;
  };
  add(t.cogs, cogs);
  add(t.offer, offer);
  add(t.cut, cut);
  add(t.fees, fee);
  steps.push({ label: t.keep, val: net, before: 0, after: net, kind: "keep" });

  const W = 600;
  const H = 244;
  const topPad = 34;
  const botPad = 30;
  const Hp = H - topPad - botPad;
  const stepW = W / steps.length;
  const barW = stepW * 0.54;
  const y = (v: number) => topPad + (1 - (v - loDomain) / range) * Hp;
  const cx = (i: number) => i * stepW + stepW / 2;
  const fill = (s: Step) =>
    s.kind === "total"
      ? "var(--ink)"
      : s.kind === "keep"
        ? s.val >= 0
          ? "var(--accent)"
          : "var(--neg)"
        : "var(--wf-down)";

  return (
    <svg
      className="wf-svg"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="P&L waterfall"
    >
      <line
        x1="0"
        y1={y(0)}
        x2={W}
        y2={y(0)}
        stroke="var(--line)"
        strokeWidth="1"
      />
      {steps.slice(0, -1).map((s, i) => (
        <line
          key={"c" + i}
          x1={cx(i) + barW / 2}
          y1={y(s.after)}
          x2={cx(i + 1) - barW / 2}
          y2={y(s.after)}
          stroke="var(--mist)"
          strokeWidth="1"
        />
      ))}
      {steps.map((s, i) => {
        const top = Math.min(y(s.before), y(s.after));
        const h = Math.max(2.5, Math.abs(y(s.before) - y(s.after)));
        return (
          <g key={i}>
            <rect
              x={cx(i) - barW / 2}
              y={top}
              width={barW}
              height={h}
              rx="3"
              fill={fill(s)}
            />
            <text
              x={cx(i)}
              y={top - 10}
              textAnchor="middle"
              className={
                "wf-svg-val" +
                (s.kind === "keep"
                  ? s.val >= 0
                    ? " wf-svg-keep"
                    : " wf-svg-neg"
                  : "")
              }
            >
              {(s.val < 0 ? "−" : "") + fmtMoney(Math.abs(s.val))}
            </text>
            <text
              x={cx(i)}
              y={H - 10}
              textAnchor="middle"
              className="wf-svg-lab"
            >
              {s.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
