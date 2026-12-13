import { it, expect } from "vitest";
import { cards, recovery, nextReview, summary } from "./learning";
import { valid } from "./model";
const days = [1, 2, 3, 4].map((id) => ({
  id,
  topics: ["Topic"],
  dsa: "Sample",
  question: "Why?",
  review: false,
}));
it("preserves earlier completions while rescheduling unfinished prerequisites", () => {
  const data = { done2: "2026-01-02" };
  const plan = recovery(days, data, "2026-01-01", "2026-01-04");
  expect(plan).toEqual({
    planned1: "2026-01-04",
    planned3: "2026-01-05",
    planned4: "2026-01-06",
  });
  expect(valid(plan)).toBe(true);
});
it("keeps DSA recall independent of concept recall", () => {
  const data = {
    nextConcept1_0: "2026-01-02",
    ...nextReview({}, "DSA1_0", "2026-01-01", 3),
  };
  expect(valid(data)).toBe(true);
  expect(cards(days, data, [["First"]]).map((c) => c.due)).toEqual([
    "2026-01-02",
    "2026-01-08",
  ]);
});
it("reports unassessed separately from zero and respects period boundaries", () => {
  expect(summary(days, {}, "2026-01-01").assessment).toBe("Unassessed");
  const data = {
    test1_0: "",
    session_2026_1: "0",
    "session_2026-01-01_1_1_DSA": "60",
    rated_DSA_3_0_1: "Easy",
    rated_DSA_1_0_1: "Forgot",
  };
  const result = summary(days.slice(0, 2), data, "2026-01-01");
  expect([result.assessment, result.minutes, result.recall]).toEqual([
    "0%",
    1,
    "0%",
  ]);
});
