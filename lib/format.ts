// Display formatters. tabular-nums everywhere these land.

export const fmt0 = (n: number): string =>
  Math.round(n).toLocaleString("en-US");

export const fmtMoney = (n: number): string => {
  const sign = n < 0 ? "-" : "";
  const a = Math.abs(n);
  return sign + "$" + (a >= 100 ? fmt0(a) : a.toFixed(2));
};

export const fmtPct = (n: number, d = 1): string => (n * 100).toFixed(d) + "%";

export const fmtX = (n: number): string => n.toFixed(2) + "×";

// compact money for big numbers: $18B / $1.4M / $144k / $980
export const fmtBig = (n: number): string => {
  const a = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  if (a >= 1e9) return sign + "$" + (a / 1e9).toFixed(a >= 1e10 ? 0 : 1) + "B";
  if (a >= 1e6) return sign + "$" + (a / 1e6).toFixed(a >= 1e7 ? 0 : 1) + "M";
  if (a >= 1e3) return sign + "$" + Math.round(a / 1e3) + "k";
  return sign + "$" + Math.round(a);
};
