import { dimensions } from "./evidence";
import { Component, computed, input } from "@angular/core";
import { summary } from "./learning";
import { Day, Data } from "./model";
@Component({
  selector: "study-insights",
  template: ` <article>
    <h2>Evidence by skill</h2>
    <p>
      Self-reported ratings with a written example. A blank record means there
      is no evidence yet.
    </p>
    @for (row of evidence(); track row.name) {
      <details>
        <summary>
          {{ row.name }} · {{ row.count }} independent of
          {{ row.list.length }} recorded
        </summary>
        @for (entry of row.list; track entry.id) {
          <a [href]="'#/Assessments/' + entry.id"
            >Day {{ entry.id }} · {{ entry.rating }}</a
          >
          <p>{{ entry.proof }}</p>
        } @empty {
          <a href="#/Assessments">Record an assessment</a>
        }
      </details>
    }
    <p>
      Activity · {{ count("projectDone") }} milestones,
      {{ count("design") }} design write-ups, {{ count("machine") }} coding
      write-ups. These totals do not grade the work.
    </p>
    <h2>Readiness by study period</h2>
    <div class="chips">
      @for (n of [7, 28]; track n) {
        <button [class.primary]="span === n" (click)="span = n">
          {{ n === 7 ? "Weeks" : "Months" }}
        </button>
      }
    </div>
    <p>
      Study minutes follow scheduled dates. Assessment scores cover attempted
      rubrics. Recall counts Good or Easy ratings. Missing evidence stays
      unscored.
    </p>
    @for (r of span === 7 ? weekly() : monthly(); track $index) {
      <details>
        <summary>
          {{
            span === 28 && $index === 4
              ? "Recovery days"
              : (span === 7 ? "Week " : "Month ") + ($index + 1)
          }}
          · {{ r.completed }} / {{ r.total }} days · {{ r.minutes }} /
          {{ r.budget }} min
        </summary>
        <p>
          {{ r.attempts }} practice attempts · {{ r.independent }} independent
          implementations
        </p>
        <p>
          Self-assessment {{ r.assessment }} · Recall {{ r.recall }} from
          {{ r.reviews }} reviews
        </p>
        @for (w of r.weak; track w.id) {
          <a class="line" [href]="'#/Lesson/' + w.id"
            >Review day {{ w.id }} · {{ w.topics[0] }}</a
          >
        }
      </details>
    }
  </article>`,
})
export class Insights {
  days = input.required<Day[]>();
  data = input.required<Data>();
  start = input.required<string>();
  count(prefix: string) {
    return Object.keys(this.data()).filter(
      (k) => k.startsWith(prefix) && this.data()[k],
    ).length;
  }
  evidence = computed(() =>
    dimensions.map(([name], i) => {
      const list = this.days()
        .map((d) => ({
          id: d.id,
          rating: this.data()["evidence_" + d.id + "_" + i],
          proof: this.data()["proof_" + d.id + "_" + i],
        }))
        .filter((x) => x.rating && x.rating !== "Not tried" && x.proof?.trim());
      return {
        name,
        list,
        count: list.filter((x) => x.rating === "Independent").length,
      };
    }),
  );
  span = 7;
  groups(size: number) {
    return Array.from(
      { length: Math.ceil(this.days().length / size) },
      (_, i) =>
        summary(
          this.days().slice(i * size, (i + 1) * size),
          this.data(),
          this.start(),
        ),
    );
  }
  weekly = computed(() => this.groups(7));
  monthly = computed(() => this.groups(28));
}
