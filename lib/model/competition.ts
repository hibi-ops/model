// Competitor subsidy / price war (STRESS-TEST W14, BUSINESS-MODEL §3.4 "Grubhub
// bought Claim — what now?"). A deep-pocketed rival pays creators more / charges
// merchants less. Hibi's two honest options:
//   HOLD — keep pricing, lose the non-loyal slice of the network.
//   MATCH — keep everyone, but the take compresses by the subsidy.
// Either way it stings. The point: the rival has to BURN that subsidy on every
// merchant and creator, every month, forever — and even then can't buy the
// creator–merchant density or the data on which post moved which block. Price is
// rentable; density isn't.

export interface CompResult {
  defectShare: number; // fraction of the network that leaves if Hibi holds
  holdRevenue: number; // Hibi monthly revenue if it holds price
  matchRevenue: number; // Hibi monthly revenue if it matches (margin compressed)
  competitorBurn: number; // what the rival must spend each month to sustain it
  better: "hold" | "match"; // which option keeps more revenue
}

export function projectCompetition(
  baseHibiRevenue: number,
  baseGmv: number,
  subsidyGap: number, // how much better the rival's offer is (0–0.5)
  loyalty: number, // network stickiness 0–1 (higher = fewer defect)
): CompResult {
  const gap = Math.max(0, subsidyGap);
  const lo = Math.min(1, Math.max(0, loyalty));
  // loyalty 0.5 is the pivot: above it, defection < gap (hold wins); below it,
  // defection > gap (matching keeps more). A loyal network beats a price war.
  const defectShare = Math.min(1, Math.max(0, gap * 2 * (1 - lo)));
  const holdRevenue = baseHibiRevenue * (1 - defectShare);
  const matchRevenue = baseHibiRevenue * (1 - gap);
  // the rival subsidises the contested GMV — at least the slice actually in play
  const competitorBurn = baseGmv * gap * Math.max(defectShare, 0.2);
  return {
    defectShare,
    holdRevenue,
    matchRevenue,
    competitorBurn,
    better: holdRevenue >= matchRevenue ? "hold" : "match",
  };
}
