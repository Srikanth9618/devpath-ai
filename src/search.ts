import { Component, computed, input, signal } from "@angular/core";
import { Day, Data } from "./model";
import { dayOne, labs } from "./content";
import { machines, designs } from "./practice";
export const curriculumTracks = [
  "Python",
  "Backend",
  "Databases",
  "AI fundamentals",
  "RAG",
  "AI workflows",
  "Frontend",
  "Testing",
  "Security",
  "DevOps",
  "System design",
  "Observability",
  "Interview",
  "Career",
  "Recovery",
];
export function category(n: number) {
  return curriculumTracks[
    [14, 21, 28, 35, 49, 56, 63, 70, 77, 84, 91, 98, 105, 112, 120].findIndex(
      (i) => n <= i,
    )
  ];
}
export function level(n: number) {
  return n < 15 ? "Foundation" : n < 57 ? "Professional" : "Experienced";
}
export function difficulty(n: number) {
  return n < 8 ? "Easy" : n < 36 ? "Medium" : "Advanced";
}
interface Hit {
  title: string;
  snippet: string;
  href: string;
  type: string;
}
@Component({
  selector: "academy-search",
  template: `
    <article>
      <h2>Search filters</h2>
      <div class="grid2">
        @for (f of choices; track f[0]) {
          <label
            >{{ f[0]
            }}<select (change)="setFilter(f[0], $any($event.target).value)">
              @for (v of f.slice(1); track v) {
                <option>{{ v }}</option>
              }
            </select></label
          >
        }
      </div>
      <p>{{ hits().length }} results</p>
    </article>
    @for (h of hits(); track $index) {
      <article>
        <small>{{ h.type }}</small
        ><a class="title" [href]="h.href">{{ h.title }}</a>
        @if (h.snippet !== h.title) {
          <p>{{ h.snippet }}</p>
        }
      </article>
    } @empty {
      <p>No matches. Try a shorter term or clear a filter.</p>
    }
  `,
})
export class Search {
  days = input.required<Day[]>();
  data = input.required<Data>();
  query = input.required<string>();
  projects = input.required<string[]>();
  milestones = input.required<string[][]>();
  today = input.required<string>();
  filters = signal<Data>({});
  choices = [
    ["Technology", "All", ...curriculumTracks],
    ["Difficulty", "All", "Easy", "Medium", "Advanced"],
    ["Level", "All", "Foundation", "Professional", "Experienced"],
    ["Completion", "All", "Complete", "Remaining"],
    ["Confidence", "All", "Weak", "Strong", "Unrated"],
    ["Bookmark", "All", "Saved"],
    ["Revision", "All", "Due", "Upcoming", "Unscheduled"],
    ["Month", "All", "1", "2", "3", "4", "Recovery"],
    ["Week", "All", ...Array.from({ length: 18 }, (_, i) => String(i + 1))],
    ["Day", "All", ...Array.from({ length: 120 }, (_, i) => String(i + 1))],
  ];
  setFilter(k: string, v: string) {
    this.filters.update((f) => ({ ...f, [k]: v }));
  }
  hits = computed(() => {
    const hits: Hit[] = [],
      data = this.data(),
      noteKeys = Object.keys(data).filter((k) => /^(note|journal)/.test(k)),
      f = this.filters(),
      q = this.query().trim().toLowerCase();
    const match = (k: string, v: string) =>
      !f[k] || f[k] === "All" || f[k] === v;
    const add = (title: string, body: string, href: string, type: string) => {
      const pos = body.toLowerCase().indexOf(q);
      if (pos < 0 && !title.toLowerCase().includes(q)) return;
      const i = Math.max(0, pos - 50);
      hits.push({
        title,
        href,
        type,
        snippet:
          (i ? "…" : "") +
          body.slice(i, i + 190) +
          (body.length > i + 190 ? "…" : ""),
      });
    };
    if (!Object.values(f).some((x) => x !== "All")) {
      this.projects().forEach((p, i) =>
        add(
          p,
          this.milestones()[i].join(" "),
          "#/Projects/" + (i + 1),
          "CodeTrust AI",
        ),
      );
      labs.forEach((l, i) =>
        add(l[0], l.slice(1).join(" "), "#/Lab/" + (i + 1), "Validation lab"),
      );
      [machines, designs].forEach((list, j) =>
        list.forEach((l, i) =>
          add(
            l[0],
            l.slice(1).join(" "),
            "#/Lab/" + (i + 1) + "/" + (j + 1),
            j ? "System design" : "Machine coding",
          ),
        ),
      );
    }
    for (const d of this.days()) {
      const n = d.id,
        tag = "Day " + n + " · ",
        confidence = Number(data["confidence" + n] || 0),
        due = data["due" + n];
      if (
        !match("Technology", category(n)) ||
        !match("Month", n > 112 ? "Recovery" : String(Math.ceil(n / 28))) ||
        !match("Week", String(Math.ceil(n / 7))) ||
        !match("Day", String(n)) ||
        !match("Completion", data["done" + n] ? "Complete" : "Remaining") ||
        !match("Bookmark", data["star" + n] ? "Saved" : "") ||
        !match("Level", level(n)) ||
        !match(
          "Confidence",
          !confidence
            ? "Unrated"
            : confidence <= 2
              ? "Weak"
              : confidence >= 4
                ? "Strong"
                : "Medium",
        ) ||
        !match(
          "Revision",
          !due ? "Unscheduled" : due <= this.today() ? "Due" : "Upcoming",
        )
      )
        continue;
      if (match("Difficulty", d.problem?.[0][0] === "E" ? "Easy" : "Medium"))
        add(d.dsa, d.problem?.join(" ") || "", "#/DSA/" + n, tag + "DSA");
      if (!match("Difficulty", difficulty(n))) continue;
      d.topics.forEach((t, i) => {
        const url = "#/Concept/" + n + "/" + i;
        add(
          t,
          [
            n === 1 ? dayOne[i].join(" ") : d.notes?.[i],
            d.references?.[i],
            ...(d.cases?.[i] || []),
          ].join(" "),
          url,
          tag + category(n),
        );
        for (const k of noteKeys)
          if (
            (k === "note" + n + "_" + i ||
              k.startsWith("journal" + n + "_" + i + "_")) &&
            data[k]
          )
            add(
              data[k].slice(0, 80),
              data[k] + (data["tags" + k] ? " " + data["tags" + k] : ""),
              url,
              tag + "Notes",
            );
      });
      add(d.question, d.answer || "", "#/Interviews/" + n, tag + "Interview");
      add(
        d.topics[0] + " exercise",
        [d.exercise, d.example?.code, d.example?.explain].join(" "),
        "#/Lesson/" + n,
        tag + "Practice",
      );
      add(
        "Reading · " + d.topics[0],
        d.resource || "",
        "#/Lesson/" + n,
        tag + "Resource",
      );
    }
    return hits;
  });
}
