import fs from "node:fs";
const refs = JSON.parse(fs.readFileSync("resources.json"));
const list = [...new Set(refs)];
const report = {};
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (list.length) {
      const url = list.shift();
      try {
        let r = await fetch(url, { signal: AbortSignal.timeout(12000) });
        report[url] = r.status;
        await r.body?.cancel();
      } catch (e) {
        report[url] = e.cause?.code || e.name;
      }
    }
  }),
);
fs.writeFileSync(
  "links.json",
  JSON.stringify(
    refs.map((url, i) => ({ day: i + 1, url, status: report[url] })),
    null,
    2,
  ),
);
console.log(
  Object.values(report).filter((x) => x === 200).length,
  "of",
  Object.keys(report).length,
  "unique URLs returned 200",
);
