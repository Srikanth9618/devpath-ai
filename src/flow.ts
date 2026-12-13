import { Component, computed, input, signal } from "@angular/core";
const flows: Record<string, string[][]> = {
  "Python references": [
    ["Bind a", "a = [1] allocates one list and binds a to it."],
    ["Alias b", "b = a creates another reference to the same list."],
    ["Mutate", "b.append(2) changes both observed values to [1,2]."],
    ["Rebind", "b = [] leaves a pointing at the original list."],
  ],
  "HTTP lifecycle": [
    ["Client", "Angular serializes a create request and assigns a request id."],
    [
      "Route",
      "FastAPI matches the method and path, then validates typed parameters.",
    ],
    [
      "Service",
      "The service checks ownership and persists the document in a transaction.",
    ],
    ["Response", "Serialize only public fields and show success after commit."],
  ],
  "Dependency injection": [
    [
      "Consumer",
      "The handler declares a document repository, without constructing one.",
    ],
    [
      "Provider",
      "A factory builds the repository using a request-scoped session.",
    ],
    [
      "Injection",
      "The framework supplies the instance. A test can substitute a fake.",
    ],
    [
      "Cleanup",
      "Release resources after the request, including when the handler fails.",
    ],
  ],
  "Database relationships": [
    ["Owner", "One user has a stable primary key."],
    ["Document", "Many document rows reference that owner."],
    [
      "Version",
      "Each version references a document and has a unique version number within it.",
    ],
    [
      "Passage",
      "Each passage belongs to a specific version so a citation remains reproducible.",
    ],
  ],
  Authentication: [
    [
      "Sign in",
      "An identity provider verifies credentials and issues a session.",
    ],
    [
      "Verify",
      "The trusted API validates the session and identifies the caller.",
    ],
    [
      "Authorize",
      "A resource policy compares the actor with the requested document scope.",
    ],
    [
      "Return",
      "Return permitted fields only. Reject a denied request before reading content.",
    ],
  ],
  "Transformer inference": [
    ["Tokens", "The tokenizer maps input text into ids."],
    [
      "Embeddings",
      "Each id selects a representation. Position information distinguishes ordering.",
    ],
    [
      "Layers",
      "Attention mixes context and feed-forward transformations update representations.",
    ],
    [
      "Next token",
      "Project the final representation to logits, sample and repeat until a stopping condition.",
    ],
  ],
  "Embedding search": [
    [
      "Passages",
      "Split authorized source text into independently retrievable spans.",
    ],
    [
      "Encode",
      "Use compatible document and query encoders with the same vector dimension.",
    ],
    [
      "Compare",
      "Rank eligible passages by a consistent distance or similarity metric.",
    ],
    [
      "Inspect",
      "Check whether the relevant evidence appears in the shortlist before generating an answer.",
    ],
  ],
  "Grounded answers": [
    ["Query", "Resolve session scope and identify the missing information."],
    [
      "Retrieve",
      "Find permitted passages and retain their versioned source ids.",
    ],
    [
      "Generate",
      "Supply selected evidence within the token budget and request cited claims.",
    ],
    [
      "Validate",
      "Verify the cited ids and support, otherwise abstain or show search results.",
    ],
  ],
  "Controlled workflow": [
    ["Propose", "The model suggests an operation and arguments."],
    [
      "Gate",
      "Validate scope, arguments, cost and any required human approval.",
    ],
    [
      "Execute",
      "Run only the bounded, permitted operation and validate its output.",
    ],
    [
      "Decide",
      "Record the outcome and either finish or return to planning within the step limit.",
    ],
  ],
  "Event loop": [
    ["Task", "Synchronous JavaScript runs until the stack empties."],
    [
      "Microtasks",
      "Promise reactions and queued microtasks run, including newly added microtasks.",
    ],
    [
      "Render chance",
      "When the browser has a rendering opportunity it can perform layout and paint.",
    ],
    [
      "Next task",
      "An eligible task such as a timer may now run. Ordering across task sources can vary.",
    ],
  ],
  "Angular view update": [
    ["Input", "An event updates a writable signal using a fresh value."],
    [
      "Invalidate",
      "Dependent computed values become stale and interested views are marked for checking.",
    ],
    [
      "Check",
      "Angular checks eligible views and recomputes tracked values when read.",
    ],
    [
      "DOM",
      "Changed bindings update the DOM. The browser performs any required style, layout and paint work.",
    ],
  ],
  "Cloud deployment": [
    [
      "Browser",
      "The browser loads static assets over HTTPS. Public configuration is visible to the user.",
    ],
    ["Gateway", "Route authenticated API traffic and apply request limits."],
    [
      "Compute",
      "Application instances use scoped workload identities for downstream access.",
    ],
    [
      "Storage",
      "Keep persistent data in private managed storage with independent restore tests.",
    ],
  ],
  "Distributed request": [
    ["Route", "A balancing layer chooses a healthy replica."],
    [
      "Work",
      "The replica validates an operation id and contacts shared storage.",
    ],
    ["Commit", "Store the effect and its replay identifier atomically."],
    [
      "Retry",
      "If the response is lost, a different replica can return the prior result.",
    ],
  ],
  "Cache-aside": [
    ["Authorize", "Verify access before looking up a private response."],
    [
      "Lookup",
      "Use a tenant and version scoped key. A valid hit returns immediately.",
    ],
    [
      "Miss",
      "On a miss read the authoritative source and coalesce concurrent refreshes.",
    ],
    [
      "Publish",
      "Cache the versioned result with bounded lifetime. Recheck version if data changed during the read.",
    ],
  ],
  "Message delivery": [
    [
      "Commit",
      "Store business state and an outbox event in the same transaction.",
    ],
    ["Publish", "A relay publishes the event with a stable id."],
    [
      "Consume",
      "The worker checks prior processing and applies the effect once.",
    ],
    [
      "Acknowledge",
      "Acknowledge after durable success. Redelivery must tolerate an already applied effect.",
    ],
  ],
};
const order = Object.keys(flows);
export function flowTitle(id: number) {
  const group = [
    [3, 4, 5, 8],
    [15, 16, 17, 18, 20, 21, 86],
    [19, 66],
    [22, 23, 24, 25, 26, 90],
    [27, 71, 72],
    [29, 30, 31, 32],
    [36, 37, 38, 39],
    [40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 102, 109],
    [50, 51, 52, 53, 54, 55, 56],
    [57, 58, 99],
    [60, 61, 63, 100],
    [78, 79, 81, 82, 83, 84],
    [85, 87, 91, 103],
    [88],
    [89],
  ];
  return order[group.findIndex((a) => a.includes(id))] || "";
}
@Component({
  selector: "study-flow",
  template: ` @if (steps(); as items) {
    <figure>
      <figcaption>
        <b>{{ title() }}</b> · Choose a stage to trace the flow
      </figcaption>
      <svg viewBox="0 0 300 96" role="img" [attr.aria-label]="description()">
        @for (step of items; track step[0]; let i = $index) {
          <g
            [attr.transform]="
              'translate(' +
              (i % 2 === 0 ? 2 : 160) +
              ',' +
              (i < 2 ? 3 : 56) +
              ')'
            "
          >
            <rect
              width="136"
              height="35"
              rx="8"
              [attr.fill]="index() === i ? '#5041ce' : 'var(--soft)'"
            />
            <text
              x="68"
              y="22"
              text-anchor="middle"
              font-size="11"
              [attr.fill]="index() === i ? 'white' : 'var(--ink)'"
            >
              {{ i + 1 }} · {{ step[0] }}
            </text>
          </g>
        }
        <path
          d="M140 20h16l-5 -5m5 5l-5 5M228 40v6H70v8l-4 -4m4 4l4 -4M140 73h16l-5 -5m5 5l-5 5"
          stroke="currentColor"
          fill="none"
        />
      </svg>
      <div class="chips">
        @for (step of items; track step[0]) {
          <button
            [class.primary]="index() === $index"
            [attr.aria-pressed]="index() === $index"
            (click)="index.set($index)"
          >
            {{ step[0] }}
          </button>
        }
      </div>
      <p aria-live="polite">{{ items[index()][1] }}</p>
    </figure>
  }`,
  styles: [
    "figure{max-width:600px;padding:14px;border:1px solid var(--line);border-radius:12px}svg{margin-top:10px;width:100%;height:auto}",
  ],
})
export class StudyFlow {
  title = input.required<string>();
  index = signal(0);
  steps = computed(() => flows[this.title()]);
  description = computed(
    () =>
      this.title() +
      ". " +
      this.steps()
        .map((s) => s[0])
        .join(" then "),
  );
}
