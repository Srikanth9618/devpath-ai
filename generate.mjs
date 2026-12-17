import fs from "node:fs";
import assert from "node:assert/strict";
const { days, project } = JSON.parse(fs.readFileSync("outline.json"));
const bugEdits = JSON.parse(fs.readFileSync("bug-edits.json"));
assert.equal(bugEdits.length, 120);
const refs = JSON.parse(fs.readFileSync("resources.json"));
assert.equal(refs.length, 120);
const bank = JSON.parse(fs.readFileSync("dsa.json"));
assert.equal(Object.keys(bank).length, 66);
const traces = JSON.parse(fs.readFileSync("dsa-walkthroughs.json"));
assert.equal(Object.keys(traces).length, 66);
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
const examples = [0, 60].flatMap((n) =>
  JSON.parse(fs.readFileSync("examples-" + n + ".json")),
);
assert.equal(examples.length, 120);
const topicLinks = JSON.parse(fs.readFileSync("topic-links.json"));
for (const url of Object.values(topicLinks))
  assert.equal(new URL(url).protocol, "https:");
const scenarios = new Map();
for (const f of fs
  .readdirSync(".")
  .filter((name) => /^cases-\d+\.txt$/.test(name))) {
  let day = Number(f.match(/\d+/)[0]);
  for (const line of fs.readFileSync(f, "utf8").trim().split(/\r?\n/)) {
    const pairs = line.split("|").map((x) => x.split("~"));
    assert(
      !scenarios.has(day) &&
        pairs.length === days[day - 1].topics.length &&
        pairs.every(
          (x) => x.length === 2 && x[0].length > 10 && x[1].length > 40,
        ),
      "Scenario coverage day " + day,
    );
    scenarios.set(day++, pairs);
  }
}
assert.equal(scenarios.size, 120);
const questions = [...scenarios.values()].flat().map((pair) => pair[0]);
assert.equal(new Set(questions).size, 620);
console.log("620 distinct scenario questions");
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
    references: d.topics.map((_, j) => topicLinks[d.id + "_" + j] || ""),
    example: examples[i],
    fault: bugEdits[i],
    cases: scenarios.get(d.id),
    checks: scenarios.get(d.id).map(([question,answer],j)=>{
      const pool = [...scenarios.get(d.id),...scenarios.get(d.id%120+1),...scenarios.get(1)].filter(pair=>pair[1]!==answer);
      const options=[...new Set(pool.map(pair=>pair[1]))].slice(0,2);
      assert.equal(options.length,2,question);
      options.splice((d.id*7+j)%3,0,answer);
      return options;
    }),
    solution: solutions[d.dsa],
    walk: traces[d.dsa],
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
      ({
        answer,
        exercise,
        english,
        problem,
        solution,
        references,
        checks,
        walk,
        example,
        cases,
        notes,
        ...d
      }) => d,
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
          "Note and scenario",
          "Draft",
          "Daily + " + d.references.filter(Boolean).length + " topic links",
          "Draft",
          "Fixture tested",
          "Draft",
          "Draft",
          "Pending",
          "Daily example, debugging fault and DSA fixtures",
          "Independent technical review and topic-specific resources outstanding",
        ].join(" | "),
      )
      .join("\n"),
);
assert.equal(unique.size, 602);
console.log(unique.size, "distinct topic notes");
console.log(seen.size, "distinct daily explanations validated");
