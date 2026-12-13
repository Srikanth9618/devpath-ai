import { machines, designs } from "./practice";
import { PythonPipe, MarkdownPipe } from "./format";
import {
  Component,
  signal,
  inject,
  DestroyRef,
  ChangeDetectorRef,
} from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { debounceTime } from "rxjs";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { Storage } from "./cloud";
import {
  revise,
  Day,
  Catalog,
  date,
  budget,
  plus,
  elapsed,
  percent,
  streak,
  hike,
  valid,
  merge,
  matches,
} from "./model";
import { fields, portals, dayOne, labs, tracks, stages } from "./content";
import {
  createIcons,
  LayoutDashboard,
  CalendarDays,
  BookOpen,
  Bookmark,
  NotebookPen,
  Clock,
  ChartColumn,
  Settings,
  CodeXml,
  Languages,
  MessagesSquare,
  RefreshCw,
  FolderKanban,
  BriefcaseBusiness,
  Search,
  Menu,
  ArrowRight,
  Check,
  Play,
  GraduationCap,
  ClipboardCheck,
  FlaskConical,
} from "lucide";
@Component({
  selector: "academy-page",
  imports: [ReactiveFormsModule, PythonPipe, MarkdownPipe],
  templateUrl: "./academy.html",
})
export class Academy extends Storage {
  machines = machines;
  designs = designs;
  stringify = JSON.stringify;
  groups = [
    ["Study", "Dashboard", "Today", "Roadmap", "Library", "Notes", "Bookmarks"],
    [
      "Practice",
      "DSA",
      "English",
      "Interviews",
      "Lab",
      "Revision",
      "Assessments",
    ],
    ["Workspace", "Timer", "Projects", "Career", "Analytics", "Settings"],
  ];
  icons: Record<string, string> = {
    Dashboard: "layout-dashboard",
    Today: "book-open",
    Roadmap: "calendar-days",
    Library: "graduation-cap",
    Notes: "notebook-pen",
    Bookmarks: "bookmark",
    DSA: "code-xml",
    English: "languages",
    Interviews: "messages-square",
    Lab: "flask-conical",
    Revision: "refresh-cw",
    Assessments: "clipboard-check",
    Timer: "clock",
    Projects: "folder-kanban",
    Career: "briefcase-business",
    Analytics: "chart-column",
    Settings: "settings",
  };
  pages = [
    "Lesson",
    "Concept",
    "Search",
    "Login",
    "Register",
    "Recover",
    ...Object.keys(this.icons),
    ...Object.keys(tracks),
  ];
  route = inject(ActivatedRoute);
  cd = inject(ChangeDetectorRef);
  milestones: string[][] = [];
  days: Day[] = [];
  projects: string[] = [];
  page = "Dashboard";
  id = 1;
  sub = 0;
  filter = "All";
  query = new FormControl("", { nonNullable: true });
  q = "";
  menu = false;
  collapsed = false;
  online = signal(navigator.onLine);
  now = signal(Date.now());
  failed = false;
  fields = fields;
  portals = portals;
  one = dayOne;
  labs = labs;
  tracks = Object.keys(tracks);
  stages = stages;
  plus = plus;
  percent = percent;
  date = date;
  hike = hike;
  keys = Object.keys;
  num = Number;
  modes: Record<string, number[]> = {
    "15": [5, 5, 5, 0, 0, 0],
    "30": [10, 10, 10, 0, 0, 0],
    "60": [10, 20, 25, 0, 5, 0],
    "120": budget("2026-01-05"),
    "240": budget("2026-01-03"),
  };
  get today() {
    return date(this.now());
  }
  get start() {
    return this.read("start") || this.today;
  }
  get current() {
    return Math.min(
      120,
      Math.max(
        1,
        1 + (Date.parse(this.today) - Date.parse(this.start)) / 86400000,
      ),
    );
  }
  get day() {
    return this.days[this.id - 1];
  }
  get plan() {
    return Object.hasOwn(this.modes, this.read("mode"))
      ? this.modes[this.read("mode")]
      : budget(this.today);
  }
  get total() {
    return this.plan.reduce((a, b) => a + b, 0);
  }
  get completed() {
    return this.days.filter((d) => this.read("done" + d.id)).length;
  }
  get weekMinutes() {
    return this.recent(7) / 60;
  }
  get due() {
    return this.days.filter(
      (d) => this.read("due" + d.id) && this.read("due" + d.id) <= this.today,
    );
  }
  get missed() {
    return this.days.filter(
      (d) => d.id < this.current && !this.read("done" + d.id),
    );
  }
  get sessions() {
    return Object.keys(this.data()).filter((k) => k.startsWith("session_"));
  }
  get seconds() {
    return this.sessions.reduce((s, k) => s + Number(this.read(k)), 0);
  }
  get run() {
    return +this.read("paused") + elapsed(+this.read("running"), this.now());
  }
  get chain() {
    return streak(
      this.sessions.map((k) => k.split("_")[1]),
      this.today,
    );
  }
  get note() {
    return "note" + this.id + "_" + this.sub;
  }
  get quick() {
    return this.id === 1
      ? this.one[this.sub][0]
      : this.day.notes?.[this.sub] || this.day.answer || "";
  }
  get results() {
    const due = this.filter === "Due" ? new Set(this.due) : new Set();
    return this.days.filter((d) => {
      const range = tracks[this.page];
      if (range && !(d.id >= range[0] && d.id <= range[1])) return false;
      const notes =
        this.page === "Notes" || this.page === "Search" ? this.notes(d.id) : [];
      if (
        (this.page === "Notes" && !notes.length) ||
        (this.page === "Bookmarks" && !this.read("star" + d.id)) ||
        (this.page === "Revision" && !this.read("due" + d.id))
      )
        return false;
      const f = this.filter;
      return (
        (f === "All" ||
          f === "Month " + Math.ceil(d.id / 28) ||
          f === "Day " + d.id ||
          (f === "Completed" && this.read("done" + d.id)) ||
          (f === "Remaining" && !this.read("done" + d.id)) ||
          (f === "Due" && due.has(d)) ||
          (f === "Saved" && this.read("star" + d.id)) ||
          (f === "Weak" && +this.read("confidence" + d.id, "5") <= 2) ||
          f === "Week " + Math.ceil(d.id / 7)) &&
        (!this.q ||
          matches(d, this.q) ||
          notes.some((k) =>
            (this.read(k) + " " + this.read("tags" + k))
              .toLowerCase()
              .includes(this.q.toLowerCase()),
          ))
      );
    });
  }
  notes(id: number) {
    return Object.keys(this.data()).filter(
      (k) =>
        (k.startsWith("note" + id + "_") ||
          k.startsWith("journal" + id + "_")) &&
        this.read(k),
    );
  }
  get journal() {
    return Object.keys(this.data()).filter(
      (k) =>
        k.startsWith("journal" + this.id + "_" + this.sub + "_") &&
        this.read(k),
    );
  }
  get conflicts() {
    return Object.keys(this.data()).filter(
      (k) => k.startsWith("conflict_") && this.read(k),
    );
  }
  get reminders() {
    return this.jobs.filter(
      (k) =>
        this.read(k + "_11") &&
        this.read(k + "_11") <= this.today &&
        !["Rejected", "Withdrawn"].includes(this.read(k)),
    );
  }
  get jobs() {
    return Object.keys(this.data()).filter(
      (k) => /^job_\d+$/.test(k) && this.read(k),
    );
  }
  filters = [
    "All",
    "Completed",
    "Remaining",
    "Due",
    "Weak",
    "Saved",
    ...Array.from({ length: 5 }, (_, i) => "Month " + (i + 1)),
    ...Array.from({ length: 18 }, (_, i) => "Week " + (i + 1)),
    ...Array.from({ length: 120 }, (_, i) => "Day " + (i + 1)),
  ];
  weeks = new Array(18).fill(0).map((_, i) => "Week " + (i + 1));
  constructor() {
    super();
    const tick = window.setInterval(() => {
      this.now.set(Date.now());
      if (navigator.onLine !== this.online()) {
        this.online.set(navigator.onLine);
        if (navigator.onLine) this.sync();
      }
    }, 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(tick));
    this.query.valueChanges
      .pipe(debounceTime(180), takeUntilDestroyed())
      .subscribe((q) => {
        this.q = q;
        if (q && this.page !== "Search") location.hash = "/Search";
        this.cd.markForCheck();
      });
    this.route.url.pipe(takeUntilDestroyed()).subscribe((parts) => {
      this.menu = false;
      this.filter = "All";
      document
        .querySelectorAll("details[open]")
        .forEach((e) => e.removeAttribute("open"));
      const [p = "Dashboard", n, c] = parts.map((s) => s.path);
      this.page = this.pages.includes(p) ? p : "Not found";
      this.id =
        Number.isInteger(+n) && +n >= 1 && +n <= 120 ? +n : this.current;
      this.sub = +c || 0;
      if (p !== "Search") {
        this.query.setValue("", { emitEvent: false });
        this.q = "";
      }
      if (this.days.length) this.load();
      window.scrollTo(0, 0);
    });
    this.open();
  }
  async open() {
    try {
      await this.init();
      const catalog: Catalog = await (await fetch("index.json")).json();
      this.milestones = catalog.milestones;
      this.days = catalog.days;
      this.projects = catalog.project;
      if (!this.route.snapshot.url[1]) this.id = this.current;
      await this.load();
    } catch {
      this.failed = true;
      this.cd.markForCheck();
    }
  }
  async load() {
    if (!this.day.topics[this.sub]) this.sub = 0;
    this.cd.markForCheck();
    try {
      await Promise.all(
        (["Search", "Revision"].includes(this.page)
          ? this.weeks.map((_, i) => i)
          : [Math.floor((this.id - 1) / 7)]
        ).map(async (w) => {
          if (this.days[7 * w].answer) return;
          const rows: Day[] = await (await fetch("week" + w + ".json")).json();
          for (const row of rows) this.days[row.id - 1] = row;
        }),
      );
      this.cd.markForCheck();
      setTimeout(() => {
        createIcons({
          icons: {
            LayoutDashboard,
            CalendarDays,
            BookOpen,
            Bookmark,
            NotebookPen,
            Clock,
            ChartColumn,
            Settings,
            CodeXml,
            Languages,
            MessagesSquare,
            RefreshCw,
            FolderKanban,
            BriefcaseBusiness,
            Search,
            Menu,
            ArrowRight,
            Check,
            Play,
            GraduationCap,
            ClipboardCheck,
            FlaskConical,
          },
        });
        if (this.page === "Analytics") this.chart();
      }, 30);
    } catch {
      this.failed = true;
      this.cd.markForCheck();
    }
  }
  async chart() {
    const { default: Chart } = await import("chart.js/auto");
    const el = document.querySelector("canvas");
    if (el && !Chart.getChart(el))
      new Chart(el, {
        type: "bar",
        data: {
          labels: this.weeks,
          datasets: [
            {
              label: "Days completed",
              backgroundColor: "#6054e8",
              data: this.weeks.map(
                (_, i) =>
                  this.days
                    .slice(i * 7, i * 7 + 7)
                    .filter((d) => this.read("done" + d.id)).length,
              ),
            },
          ],
        },
      });
  }
  complete() {
    const k = "done" + this.id;
    this.write({
      [k]: this.read(k) ? "" : this.today,
      ["due" + this.id]: this.read(k) ? "" : plus(this.today, 1),
      ["level" + this.id]: "0",
    });
  }
  rate(id: number, i: number) {
    const level = revise(+this.read("level" + id), i);
    this.write({
      ["level" + id]: String(level),
      ["due" + id]: plus(this.today, [1, 3, 7, 14, 30][level]),
      ["confidence" + id]: String(i + 1),
    });
  }

  pause() {
    this.write({ paused: String(this.run), running: "" });
  }
  reset() {
    this.write({ running: "", paused: "" });
  }
  log(seconds: number) {
    if (seconds > 0 && seconds <= 86400)
      this.put(
        "session_" +
          this.today +
          "_" +
          Date.now() +
          "_" +
          this.id +
          "_" +
          this.read("category", "Lesson"),
        String(seconds),
      );
  }
  stop() {
    this.log(this.run);
    this.reset();
  }
  recent(n: number) {
    return this.sessions
      .filter((k) => k.split("_")[1] >= plus(this.today, 1 - n))
      .reduce((a, k) => a + Number(this.read(k)), 0);
  }
  versionNote() {
    if (this.read(this.note))
      this.put("history_" + this.note + "_" + Date.now(), this.read(this.note));
  }
  history() {
    return Object.keys(this.data())
      .filter((k) => k.startsWith("history_" + this.note + "_"))
      .reverse();
  }
  edit(value: string) {
    this.write({
      [this.note]: value,
      ["edited" + this.note]: new Date().toLocaleString(),
    });
  }
  remove() {
    if (confirm("Clear note? A previous version will remain in history.")) {
      this.versionNote();
      this.edit("");
    }
  }
  restoreNote(k: string) {
    this.versionNote();
    this.edit(this.read(k));
  }

  slug(s: string) {
    return (
      (
        {
          "Two Sum II": "two-sum-ii-input-array-is-sorted",
          "Lowest Common Ancestor of a BST":
            "lowest-common-ancestor-of-a-binary-search-tree",
        } as Record<string, string>
      )[s] || s.toLowerCase().replaceAll(" ", "-")
    );
  }
  addJob() {
    this.put("job_" + Date.now(), "Interested");
  }
  shift() {
    if (
      confirm(
        "Shift the entire plan by " +
          this.missed.length +
          " days? Your progress stays intact.",
      )
    )
      this.put("start", plus(this.start, this.missed.length));
  }
  backup(kind: string) {
    const d = this.data();
    let body = JSON.stringify({ version: 1, data: d }),
      ext = "json";
    if (kind === "notes") {
      body = Object.keys(d)
        .filter((k) => k.startsWith("note") || k.startsWith("journal"))
        .map((k) => "## " + k + "\n\n" + d[k])
        .join("\n\n");
      ext = "md";
    }
    if (kind === "calendar") {
      body = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//DevPath//EN",
        ...this.days
          .filter((x) => this.read("due" + x.id))
          .flatMap((x) => [
            "BEGIN:VEVENT",
            "UID:revision" + x.id + "@devpath",
            "DTSTAMP:" +
              new Date().toISOString().replace(/[-:]/g, "").split(".")[0] +
              "Z",
            "DTSTART;VALUE=DATE:" + this.read("due" + x.id).replaceAll("-", ""),
            "SUMMARY:Review day " + x.id,
            "END:VEVENT",
          ]),
        "END:VCALENDAR",
      ].join("\r\n");
      ext = "ics";
    }
    if (["session", "dsa", "interview", "project", "job"].includes(kind)) {
      ext = "csv";
      body =
        "key,value\r\n" +
        Object.entries(d)
          .filter(([k]) => k.startsWith(kind))
          .map(
            ([k, v]) =>
              k +
              ',"' +
              v.replace(/^[=+@\-\s]/, "'$&").replaceAll('"', '""') +
              '"',
          )
          .join("\r\n");
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([body]));
    a.download = kind + "-" + this.today + "." + ext;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  async restore(file: File, mode: string) {
    try {
      if (!file || file.size > 10000000) throw Error();
      const b = JSON.parse(await file.text());
      if (b.version !== 1 || !valid(b.data)) throw Error();
      if (
        confirm(
          mode +
            " " +
            Object.keys(b.data).length +
            " records including " +
            Object.keys(b.data).filter((k) => k.startsWith("note")).length +
            " notes? A backup will download first.",
        )
      ) {
        this.backup("all");
        this.data.set(mode === "Merge" ? merge(this.data(), b.data) : b.data);
        this.save();
      }
    } catch {
      alert("Invalid backup. Choose a version 1 DevPath file under 10 MB.");
    }
  }
  score() {
    return percent(
      [0, 1, 2, 3].filter((i) => this.read("test" + this.id + "_" + i)).length,
      4,
    );
  }
  weekIndex() {
    return Math.floor((this.current - 1) / 7);
  }
  reload() {
    location.reload();
  }
}
