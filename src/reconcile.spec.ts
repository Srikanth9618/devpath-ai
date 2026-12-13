import { it, expect } from "vitest";
import { reconcile, delta } from "./reconcile";
it("combines independent changes without reverting cloud progress", () => {
  const base = { done1: "", note1_0: "a" };
  const local = { ...base, note1_0: "b" };
  const remote = { ...base, done1: "2026-12-12" };
  const out = reconcile(base, local, remote);
  expect(delta(remote, out)).toEqual({ note1_0: "b" });
  expect(out.done1).toBe("2026-12-12");
});
it("keeps simultaneous edits and propagates intentional removals", () => {
  const out = reconcile(
    { note1_0: "a", star1: "yes" },
    { note1_0: "b" },
    { note1_0: "c", star1: "yes" },
  );
  expect(Object.values(out).sort()).toEqual(["b", "c"]);
  expect(out.note1_0).toBe("c");
  expect(delta({ star1: "yes" }, {})).toEqual({ star1: null });
});
