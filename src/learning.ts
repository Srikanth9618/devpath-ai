import { Data, Day, plus, percent, revise, budget } from "./model";
export type Kind = "Concept" | "DSA" | "Interviews";
export interface Card {
  key: string;
  kind: Kind;
  day: number;
  index: number;
  title: string;
  answer: string;
  due: string;
  rating: string;
}
export const ratings = ["Forgot", "Difficult", "Good", "Easy"];
export function nextReview(
  data: Data,
  key: string,
  now: string,
  index: number,
) {
  const level = revise(Number(data["step" + key] || 0), index);
  return {
    ["step" + key]: String(level),
    ["next" + key]: plus(now, [1, 3, 7, 14, 30][level]),
    ["recall" + key]: ratings[index],
  };
}
export function cards(days: Day[], data: Data, first: string[][]): Card[] {
  const out: Card[] = [];
  for (const d of days) {
    const add = (kind: Kind, index: number, title: string, answer: string) => {
      const key = kind + d.id + "_" + index;
      const due = data["next" + key];
      if (due)
        out.push({
          key,
          kind,
          day: d.id,
          index,
          title,
          answer,
          due,
          rating: data["recall" + key] || "Unrated",
        });
    };
    d.topics.forEach((t, i) =>
      add(
        "Concept",
        i,
        t,
        d.id === 1 ? first[i][0] : d.notes?.[i] || d.answer || "",
      ),
    );
    add("DSA", 0, d.dsa, d.problem?.[2] || "");
    add("Interviews", 0, d.question, d.answer || "");
  }
  return out.sort((a, b) => a.due.localeCompare(b.due));
}
export function planned(data: Data, start: string, id: number) {
  return data["planned" + id] || plus(start, id - 1);
}
export function recovery(
  days: Day[],
  data: Data,
  start: string,
  today: string,
) {
  const remaining = days.filter((d) => !data["done" + d.id]);
  const missed = remaining.filter((d) => planned(data, start, d.id) < today);
  const changes: Data = {};
  if (!missed.length) return changes;
  // Preserve completed dates. Keep prerequisite order for every unfinished day.
  let cursor = today;
  for (const d of remaining) {
    const old = planned(data, start, d.id);
    const target = old > cursor ? old : cursor;
    if (old !== target) changes["planned" + d.id] = target;
    cursor = plus(target, 1);
  }
  return changes;
}
export function summary(days: Day[], data: Data, start: string) {
  const dates = new Set(days.map((d) => planned(data, start, d.id)));
  let studied = 0,
    attempts = 0,
    reviews = 0,
    recalled = 0;
  const ids = new Set(days.map((d) => d.id));
  for (const [key, value] of Object.entries(data)) {
    if (key.startsWith("session_") && dates.has(key.split("_")[1]))
      studied += +value;
    if (key.startsWith("try_") && ids.has(+key.split("_")[2])) attempts++;
    if (key.startsWith("rated_") && ids.has(+key.split("_")[2])) {
      reviews++;
      if (value === "Good" || value === "Easy") recalled++;
    }
  }
  const completed = days.filter((d) => data["done" + d.id]).length;
  const weak = days.filter((d) => Number(data["confidence" + d.id] || 5) <= 2);
  const graded = days.filter((d) =>
    [0, 1, 2, 3].some((i) => Object.hasOwn(data, "test" + d.id + "_" + i)),
  );
  const scores = graded.flatMap((d) =>
    [0, 1, 2, 3].map((i) => data["test" + d.id + "_" + i]),
  );
  return {
    completed,
    total: days.length,
    weak,
    attempts,
    minutes: Math.floor(studied / 60),
    budget: [...dates].reduce(
      (n, t) => n + budget(t).reduce((a, b) => a + b, 0),
      0,
    ),
    assessment: scores.length
      ? percent(scores.filter(Boolean).length, scores.length) + "%"
      : "Unassessed",
    independent: graded.filter((d) => data["test" + d.id + "_0"]).length,
    recall: reviews ? percent(recalled, reviews) + "%" : "Unrated",
    reviews,
  };
}
export const rubrics = [
  [
    "Implemented without AI",
    "Passed boundary cases",
    "Explained trade-offs",
    "Demonstrated recovery",
  ],
  [
    "Built a pipeline independently",
    "Checked missing evidence",
    "Compared quality and cost",
    "Demonstrated safe fallback",
  ],
  [
    "Diagnosed a defect unaided",
    "Reproduced a regression",
    "Explained access boundaries",
    "Verified a rollback",
  ],
  [
    "Designed without prompts",
    "Estimated workload and constraints",
    "Defended an alternative",
    "Traced a failure and recovery",
  ],
  [
    "Repeated a weak task independently",
    "Passed the previous failure case",
    "Explained the improvement",
    "Recorded remaining risks",
  ],
];
