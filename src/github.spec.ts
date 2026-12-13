import { it, expect } from "vitest";
import { combine, decodeBackup, encodeBackup } from "./github";
it("round trips multilingual notes and rejects foreign backups", () => {
  const data = { note2_0: "తెలుగు 💻 中文 ₹" };
  expect(decodeBackup(encodeBackup(data))).toEqual(data);
  expect(() =>
    decodeBackup(btoa('{"version":1,"data":{"password":"x"}}')),
  ).toThrow();
});
it("preserves independent work and both competing notes", () => {
  const merged = combine(
    { note1_0: "old" },
    { note1_0: "mobile", star2: "yes" },
    { note1_0: "desktop", done3: "yes" },
  );
  expect(Object.values(merged)).toContain("mobile");
  expect(merged).toMatchObject({
    note1_0: "desktop",
    star2: "yes",
    done3: "yes",
  });
  expect(
    combine(undefined, { start: "2026-10-03" }, { start: "2026-01-01" }).start,
  ).toBe("2026-01-01");
});

import { accessIssue } from "./github";
it("distinguishes credentials, repository access, upload permission and throttling", () => {
  expect(accessIssue(401, "", false, false)).toContain("rejected");
  expect(accessIssue(404, "", false, false)).toContain(
    "Only select repositories",
  );
  expect(accessIssue(403, "/contents/learning.json", true, false)).toContain(
    "Upload (403)",
  );
  expect(accessIssue(403, "", false, true)).toContain("rate limit");
});
