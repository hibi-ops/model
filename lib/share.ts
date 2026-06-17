// Encode the whole interactive state into a shareable link, and read it back.
// Lets you send a VC "here's the model at incrementality 50%".
import { useModel } from "./store";

const KEYS = [
  "mode",
  "lang",
  "industry",
  "inputs",
  "clickToVisit",
  "budgetOn",
  "scale",
  "creatorStores",
  "creatorTarget",
] as const;

export function buildShareUrl(): string {
  const s = useModel.getState() as unknown as Record<string, unknown>;
  const snap: Record<string, unknown> = {};
  for (const k of KEYS) snap[k] = s[k];
  const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(snap))));
  return location.origin + location.pathname + "#s=" + b64;
}

export function loadFromHash(): boolean {
  const m = location.hash.match(/s=([^&]+)/);
  if (!m) return false;
  try {
    const snap = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
    useModel.getState().load(snap);
    // consume the link one-shot, so a later reset/edit + refresh doesn't re-apply it
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch {
      /* ignore */
    }
    return true;
  } catch {
    return false;
  }
}
