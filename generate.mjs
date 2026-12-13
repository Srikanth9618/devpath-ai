import fs from "node:fs";
import assert from "node:assert/strict";
const { days, project } = JSON.parse(fs.readFileSync("outline.json"));
const refs = JSON.parse(fs.readFileSync("resources.json"));
assert.equal(refs.length, 120);
const bank = JSON.parse(fs.readFileSync("dsa.json"));
assert.equal(Object.keys(bank).length, 66);
const solutions = JSON.parse(fs.readFileSync("solutions.json"));
assert.equal(Object.keys(solutions).length, 66);
const cards = JSON.parse(fs.readFileSync("concepts.json"));
const milestones = fs
  .readFileSync("milestones.txt", "utf8")
  .trim()
  .split(/\r?\n/)
  .map((x) => x.split("|"));
assert(
  milestones.length === project.length &&
    milestones.every((m) => m.length === 2 && m.every((x) => x.length > 35)),
);
const unique = new Set();
let rows = fs.readFileSync("lessons.txt", "utf8").trim().split(/\r?\n/);
assert.equal(days.length, 120);
assert.equal(rows.length, 120);
assert.equal(project.length, 34);
let seen = new Set();
for (const [i, d] of days.entries()) {
  const [question, answer, exercise] = rows[i].split("|");
  assert(
    d.id === i + 1 &&
      d.topics.length &&
      d.dsa &&
      question &&
      answer.length > 60 &&
      exercise &&
      !seen.has(answer),
  );
  seen.add(answer);
  if (i > 0 && i < 112)
    d.notes = d.topics.map((t) => {
      const n = cards[d.id][t];
      assert(n && n.length > 45 && !unique.has(n), d.id + " " + t);
      unique.add(n);
      return n;
    });
  assert.equal(new URL(refs[i]).protocol, "https:");
  assert(bank[d.dsa]?.length === 3);
  assert(solutions[d.dsa]);
  Object.assign(d, {
    solution: solutions[d.dsa],
    problem: bank[d.dsa],
    resource: refs[i],
    question,
    answer,
    exercise,
    english:
      [
        "Explain to a teammate",
        "Summarize for a manager",
        "Give a stand-up update on",
        "Compare two approaches to",
        "Describe a failure involving",
        "Present a demo of",
        "Give a weekly retrospective covering",
      ][i % 7] +
      " " +
      d.topics[0] +
      ". Record 90 seconds. Listen for pauses, rewrite one sentence and repeat.",
  });
}
fs.writeFileSync(
  "public/index.json",
  JSON.stringify({
    days: days.map(
      ({ answer, exercise, english, problem, solution, notes, ...d }) => d,
    ),
    project,
    milestones,
  }),
);
for (let w = 0; w < 18; w++)
  fs.writeFileSync(
    "public/week" + w + ".json",
    JSON.stringify(days.slice(7 * w, 7 * w + 7)),
  );
fs.writeFileSync(
  "CURRICULUM_STATUS.md",
  "# Day review\n\nDay | Content | Concepts | Quick notes | Resources | Interview | DSA | English | Exercise | Technical review | Code validated | Issues\n---|---|---|---|---|---|---|---|---|---|---|---\n" +
    days
      .map((d) =>
        [
          d.id,
          "Draft",
          "Partial",
          "Draft",
          "Day link",
          "Draft",
          "Fixture tested",
          "Draft",
          "Draft",
          "Pending",
          "DSA fixture only",
          "Needs concept depth and review",
        ].join(" | "),
      )
      .join("\n"),
);
assert.equal(unique.size, 602);
console.log(unique.size, "distinct topic notes");
console.log(seen.size, "distinct daily explanations validated");
