"use client";

import { useModel, windowToMaxVisits } from "@/lib/store";
import { STR } from "@/lib/i18n";
import { fmtMoney } from "@/lib/format";
import { offerBreakpoints, breakevenVisitForOffer } from "@/lib/model/offer";

// The merchant's hero control: drag the offer, the track shows which zone you're
// in and the line above flips with it. A live "all-in to win this customer" chip
// (visit-1 acquisition cost, recomputed locally) stays in step with the slider.
export default function OfferControl() {
  const { lang, inputs, patch } = useModel();
  const t = STR[lang].offer;

  const avg = Math.max(1, inputs.avgCheck);
  const offer = inputs.discountCurve[0];
  const bp = offerBreakpoints({
    ...inputs,
    maxVisitIndex: windowToMaxVisits(inputs.passWindowDays),
  });
  const visit = breakevenVisitForOffer(bp, offer);

  // live visit-1 all-in acquisition cost (same formula as engine.ts firstCostPerNew)
  const firstComm = inputs.takeCurve[0] * avg;
  const firstFee = inputs.feePct * firstComm + inputs.feeFixed;
  const liveCost = firstComm + offer + firstFee;

  const clamp = (v: number) => Math.max(0, Math.min(avg, v));
  const p0 = (clamp(bp[0] ?? 0) / avg) * 100;
  const p1 = Math.max(p0, (clamp(bp[1] ?? 0) / avg) * 100);
  const grad =
    `linear-gradient(to right, var(--pos) 0% ${p0}%, ` +
    `color-mix(in srgb, var(--pos) 45%, var(--mist)) ${p0}% ${p1}%, ` +
    `var(--neg) ${p1}% 100%)`;
  const tone =
    visit === 1 ? "var(--accent)" : visit == null ? "var(--neg)" : "var(--ink)";

  const a = bp[0] ?? 0;
  const b = bp[1] ?? 0;

  return (
    <section className="beat">
      <p className="beat-eye">{t.eyebrow}</p>
      <h2 className="beat-h">{t.title}</h2>

      <p className="offer-readout" style={{ color: tone }}>
        {t.readout(fmtMoney(offer), visit)}
      </p>

      <input
        className="offer-range"
        type="range"
        min={0}
        max={Math.round(avg)}
        step={0.5}
        value={offer}
        style={{ background: grad }}
        onChange={(e) =>
          patch({
            discountCurve: [
              parseFloat(e.target.value),
              ...inputs.discountCurve.slice(1),
            ],
          })
        }
      />
      <div className="offer-scale">
        <span>$0</span>
        <span className="offer-live">{t.live(fmtMoney(liveCost))}</span>
        <span>{fmtMoney(avg)}</span>
      </div>

      <p className="offer-sweet">
        {a > 0 ? t.bounds(fmtMoney(a), fmtMoney(b)) : t.sweetFree(visit ?? 1)}
      </p>
    </section>
  );
}
