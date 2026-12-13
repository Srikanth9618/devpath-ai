import { it, expect } from "vitest";
import {
  budget,
  date,
  plus,
  revise,
  elapsed,
  merge,
  valid,
  streak,
  hike,
  percent,
  matches,
} from "./model";
it("has 288 hours for any 112 consecutive days", () => {
  expect(
    Array.from({ length: 112 }, (_, i) =>
      budget(plus("2026-12-13", i)).reduce((a, b) => a + b),
    ).reduce((a, b) => a + b),
  ).toBe(288 * 60);
});
it("crosses leap day and IST midnight", () => {
  expect(plus("2024-02-28", 2)).toBe("2024-03-01");
  expect(date(Date.parse("2026-01-01T18:30Z"))).toBe("2026-01-02");
});
it("bounds recall intervals", () => {
  expect(revise(4, 3)).toBe(4);
  expect(revise(4, 0)).toBe(0);
  expect(revise(0, 2)).toBe(1);
});
it("calculates elapsed full seconds", () => {
  expect(elapsed(2000, 3999)).toBe(1);
  expect(elapsed(2000, 1000)).toBe(0);
});
it("keeps conflicting notes", () => {
  expect(Object.values(merge({ note1: "a" }, { note1: "b" })).sort()).toEqual([
    "a",
    "b",
  ]);
});
it("rejects nested data and unsafe keys", () => {
  expect(valid({ note1: {} })).toBe(false);
  expect(valid(JSON.parse('{"__proto__":"x"}'))).toBe(false);
  expect(valid({ note1: "test" })).toBe(true);
});
it("stops at gaps", () =>
  expect(streak(["2026-01-01", "2026-01-03"], "2026-01-03")).toBe(1));
it("calculates growth", () => {
  expect(hike(14, 25)).toBe("78.57%");
  expect(hike(0, 25)).toContain("positive");
});
it("calculates completion and scores", () => {
  expect(percent(1, 4)).toBe(25);
  expect(percent(2, 0)).toBe(0);
});
it("finds concepts case insensitively", () =>
  expect(
    matches(
      {
        id: 1,
        topics: ["Python"],
        dsa: "Two Sum",
        question: "Why?",
        review: false,
      },
      "PYTHON",
    ),
  ).toBe(true));
it("validates backup settings and revision dates", () => {
  expect(valid({ start: "2026-02-30" })).toBe(false);
  expect(valid({ mode: "constructor" })).toBe(false);
  expect(valid({ level1: "-2" })).toBe(false);
  expect(
    valid({
      note1_2: "ok",
      due1: "",
      attemptDSA1: "yes",
      job_123_2: "city",
      history_note1_2_123: "old",
    }),
  ).toBe(true);
});
it("keeps a remote note when an offline copy is blank", () =>
  expect(merge({ note1_0: "new" }, { note1_0: "" }).note1_0).toBe("new"));
