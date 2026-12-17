export interface Day {
  checks?: string[][];
  fault?: [string,string];
  references?: string[];
  example?: { lang: string; code: string; explain: string; output: string };
  cases?: string[][];
  notes?: string[];
  solution?: {
    python: string;
    javascript: string;
    input: unknown;
    output: unknown;
  };
  problem?: string[];
  walk?: [string, string, unknown, unknown];
  resource?: string;
  id: number;
  topics: string[];
  dsa: string;
  review: boolean;
  question: string;
  answer?: string;
  exercise?: string;
  english?: string;
}
export interface Catalog {
  milestones: string[][];
  days: Day[];
  project: string[];
}
export type Data = Record<string, string>;
export function date(time = Date.now()) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = formatter.formatToParts(time);
  return ["year", "month", "day"]
    .map((type) => parts.find((p) => p.type === type)?.value)
    .join("-");
}
export function plus(start: string, n: number) {
  return new Date(Date.parse(start) + 86400000 * n).toISOString().slice(0, 10);
}
export function budget(day: string) {
  return [
    [30, 30, 60, 60, 45, 15],
    [20, 30, 60, 0, 10, 0],
    [30, 45, 60, 90, 15, 0],
  ][[0, 1, 1, 1, 1, 1, 2][new Date(day).getUTCDay()]];
}
export function revise(previous: number, rating: number) {
  return Math.max(0, Math.min(4, rating === 0 ? 0 : previous + rating - 1));
}
export function hike(a: number, b: number) {
  return a > 0
    ? (((b - a) * 100) / a).toFixed(2) + "%"
    : "Enter positive current pay";
}
export function elapsed(start: number, now: number) {
  return start ? Math.max(0, Math.floor((now - start) / 1000)) : 0;
}

export function valid(x: unknown): x is Data {
  if (
    !x ||
    typeof x !== "object" ||
    Array.isArray(x) ||
    Object.keys(x).length > 30000
  )
    return false;
  return Object.entries(x).every(([k, v]) => {
    if (typeof v !== "string" || v.length > 200000 || k.length > 90)
      return false;
    if (/^try_(DSA|English|Interviews|Lab|Assessments)_\d+_\d+$/.test(k))
      return true;
    if (
      /^rated_(Concept|DSA|Interviews|Lesson)_\d+_\d+_\d+$/.test(k) ||
      /^recall(Concept|DSA|Interviews)\d+_\d+$/.test(k)
    )
      return ["Forgot", "Difficult", "Good", "Easy"].includes(v);
    if (/^step(Concept|DSA|Interviews)\d+_\d+$/.test(k))
      return /^[0-4]$/.test(v);
    if (
      /^planned\d+$/.test(k) ||
      /^next(Concept|DSA|Interviews)\d+_\d+$/.test(k) ||
      k === "start" ||
      /^due\d+$/.test(k)
    )
      return (
        (!v && k !== "start") ||
        (/^\d{4}-\d\d-\d\d$/.test(v) &&
          Number.isFinite(Date.parse(v)) &&
          plus(v, 0) === v &&
          v >= "1900-01-01" &&
          v < "9999-01-01")
      );
    if (/^evidence_\d+_\d+$/.test(k))
      return [
        "Not tried",
        "Needs practice",
        "With guidance",
        "Independent",
      ].includes(v);
    if (/^(guided|memory)\d+_\d+_[0-3]$/.test(k)) return true;
    if (/^bug\d+$/.test(k)) return true;
    if (/^(speech|strategy)\d+_[0-3]$/.test(k)) return true;
    if (/^(guess|choice|apply)\d+_\d+$/.test(k) || /^dsapredict\d+$/.test(k)) return true;
    if (/^proof_\d+_\d+$/.test(k)) return true;
    if (/^ability_\d+_\d+$/.test(k)) return /^[1-5]$/.test(v);
    if (k === "mode")
      return ["Auto", "15", "30", "60", "120", "240"].includes(v);
    if (k === "theme") return ["Light", "Dark", "System"].includes(v);
    if (k === "category")
      return [
        "Lesson",
        "DSA",
        "English",
        "Project",
        "Interview",
        "Revision",
      ].includes(v);
    if (/^level\d+$/.test(k)) return /^[0-4]$/.test(v);
    if (/^confidence\d+$/.test(k)) return /^[1-5]$/.test(v);
    if (
      k === "running" ||
      k === "paused" ||
      /^session_\d{4}-\d\d-\d\d_\d+(_\d+_[a-zA-Z]+)?$/.test(k)
    )
      return /^\d{0,14}$/.test(v);
    if (/^conflict_/.test(k))
      return /^conflict_note\d+_\d+_[a-f0-9-]{36}$/.test(k);
    return /^(focus|((tags|edited)?note|done|star|concept|machine|design|test|dsa|interviews|lab|english|assessments|projectDone|project|pay|job_|attempt(DSA|English|Lab|Interviews|Assessments)|history_note|priority|schedule|practice|journal)\d+(_\d+)*)$/.test(
      k,
    );
  });
}
export function merge(a: Data, b: Data) {
  const out = { ...a, ...b };
  for (const k of Object.keys(a))
    if (k.startsWith("note") && Object.hasOwn(b, k) && a[k] !== b[k]) {
      out[k] = a[k] || b[k];
      if (a[k] && b[k]) out["conflict_" + k + "_" + crypto.randomUUID()] = b[k];
    }
  return out;
}
export function streak(days: string[], today: string) {
  let n = 0;
  while (days.includes(plus(today, -n))) n++;
  return n;
}
export function percent(n: number, total: number) {
  return total ? Math.round((n * 100) / total) : 0;
}
export function matches(d: Day, q: string) {
  return JSON.stringify(d).toLowerCase().includes(q.trim().toLowerCase());
}
