import { loadPyodide } from "pyodide";
import fs from "node:fs";
import assert from "node:assert/strict";
import vm from "node:vm";
import { dayOne } from "./src/content.ts";
const py = await loadPyodide();
const read = (f) => JSON.parse(fs.readFileSync(f));
const solutions = read("solutions.json");
const names = Object.keys(read("dsa.json"));
assert.equal(names.length, 66);
py.runPython(`import json
class Node:
    def __init__(self,val):
        self.val=val
        self.left=self.right=self.next=None
def make(a,tree):
    if not isinstance(a,list): return a
    nodes=[Node(v) for v in a]
    for i,n in enumerate(nodes):
        if tree:
            if 2*i+1<len(a): n.left=nodes[2*i+1]
            if 2*i+2<len(a): n.right=nodes[2*i+2]
        elif i+1<len(a): n.next=nodes[i+1]
    return nodes[0]
def unpack(n,tree):
    if not isinstance(n,Node): return n
    q=[n]
    for x in q: q.extend(y for y in ([x.left,x.right] if tree else [x.next]) if y)
    return [v.val for v in q]`);
class Node {
  constructor(val) {
    this.val = val;
    this.left = this.right = this.next = null;
  }
}
let count = 0;
for (const [i, name] of names.entries()) {
  const { javascript, python } = solutions[name];
  const extra = read("dsa-walkthroughs.json")[name];
  for (const [input, output] of [
    [solutions[name].input, solutions[name].output],
    extra.slice(2),
  ]) {
    const tree = i >= 29 && i <= 37,
      list = i >= 18 && i <= 22;
    const args = structuredClone(input).map((a) => {
      if (!(tree || list) || !Array.isArray(a)) return a;
      let nodes = a.map((x) => new Node(x));
      nodes.forEach((n, j) => {
        if (tree) {
          n.left = nodes[2 * j + 1] ?? null;
          n.right = nodes[2 * j + 2] ?? null;
        } else n.next = nodes[j + 1] ?? null;
      });
      return nodes[0];
    });
    let result = vm.runInNewContext(
      javascript + ";solve(...args)",
      { args, Node },
      { timeout: 1000 },
    );
    if (result instanceof Node) {
      let q = [result];
      for (const x of q)
        q.push(...(tree ? [x.left, x.right] : [x.next]).filter(Boolean));
      result = q.map((x) => x.val);
    }
    assert.deepEqual(JSON.parse(JSON.stringify(result)), output, name + " JS");
    py.globals.set("raw", JSON.stringify(input));
    py.globals.set("tree", tree);
    py.globals.set("wrap", tree || list);
    let second = py.runPython(
      python +
        "\nargs=json.loads(raw)\nif wrap: args=[make(a,tree) for a in args]\njson.dumps(unpack(solve(*args),tree))",
    );
    assert.deepEqual(JSON.parse(second), output, name + " Python");
    count += 2;
  }
}
console.log(count, "DSA fixture checks passed");

const expected = [
  "Ready",
  "14",
  "2.5 2 1",
  "int True",
  "Entered '14'",
  "28",
  "15",
  "39",
  "78.57%",
];
for (let i = 1; i < dayOne.length; i++) {
  py.globals.set("snippet", dayOne[i][1]);
  const output = py.runPython(
    "import io,contextlib\nbuf=io.StringIO()\nwith contextlib.redirect_stdout(buf): exec(snippet, {'input':lambda prompt:'14'})\nbuf.getvalue().strip()",
  );
  assert.equal(output, expected[i - 1]);
}
console.log("9 Day 1 Python snippets passed");

const daily = [...read("examples-0.json"), ...read("examples-60.json")];
const { PGlite } = await import("@electric-sql/pglite");
const database = new PGlite();
async function execute(d) {
  let got;
  if (d.lang === "Python") {
    py.globals.set("snippet", d.code);
    got = py.runPython(
      "import io,contextlib\nbuf=io.StringIO()\nwith contextlib.redirect_stdout(buf): exec(snippet,{})\nbuf.getvalue().strip()",
    );
  } else if (d.lang === "SQL") {
    got = JSON.stringify((await database.query(d.code)).rows);
  } else {
    const logs = [];
    await vm.runInNewContext(
      d.code,
      { console: { log: (...a) => logs.push(a.join(" ")) } },
      { timeout: 1000 },
    );
    got = logs.join("\n");
  }
  return got;
}
const bugs = read("bug-edits.json");
for (const [i, d] of daily.entries()) {
  assert.equal(await execute(d), d.output, "Reference day " + (i + 1));
  const [from, to] = bugs[i];
  assert.ok(d.code.includes(from));
  let observed;
  try {
    observed = await execute({ ...d, code: d.code.replace(from, to) });
  } catch (error) {
    observed = String(error);
  }
  assert.notEqual(observed, d.output, "Fault undetected on day " + (i + 1));
}
console.log("120 faulty examples distinguished from their repairs");
await database.close();
console.log(daily.length, "daily example outputs verified");
