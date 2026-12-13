import { Data } from "./model";
export function delta(base: Data, now: Data) {
  const changes: Record<string, string | null> = {};
  for (const k of new Set([...Object.keys(base), ...Object.keys(now)]))
    if (now[k] !== base[k]) changes[k] = now[k] ?? null;
  return changes;
}
export function reconcile(base: Data, local: Data, remote: Data) {
  const out = { ...remote };
  for (const [k, v] of Object.entries(delta(base, local))) {
    if (
      remote[k] !== base[k] &&
      remote[k] !== local[k] &&
      /^note\d+_\d+$/.test(k)
    ) {
      if (v && remote[k]) out["conflict_" + k + "_" + crypto.randomUUID()] = v;
      else if (v) out[k] = v;
      continue;
    }
    if (v === null) delete out[k];
    else out[k] = v;
  }
  return out;
}
