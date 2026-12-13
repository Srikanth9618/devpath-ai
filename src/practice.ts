export const machines = [
  [
    "Angular data table",
    "Render 500 synthetic records with stable sorting, case-insensitive filtering and keyboard-accessible headers.",
    "Filter after sorting duplicate names. Verify row selection stays attached to ids.",
  ],
  [
    "Paginated dashboard",
    "Load a page at a time and keep filters in URL state. Add empty, error and retry states.",
    "Navigate back and change the page size. Verify the page resets when results shrink.",
  ],
  [
    "Search with cancellation",
    "Debounce a reactive input and switch to the latest request. Expose loading and retry.",
    "Delay the first query longer than the second. Only results for the latest intent should appear.",
  ],
  [
    "Dynamic forms",
    "Build a typed FormArray of contacts with cross-field validation and removable rows.",
    "Remove the middle contact and verify the final row retains its error state.",
  ],
  [
    "Accessible modal",
    "Implement a dialog with focus containment, Escape and focus restoration.",
    "Test keyboard-only interaction and restoration after closing.",
  ],
  [
    "Notification center",
    "Queue messages by severity with dismissal and duplicate suppression.",
    "Announce errors once and pause expiration while focused.",
  ],
  [
    "Route protection",
    "Return a redirect for anonymous users and enforce authorization again at the API.",
    "Check an expired session preserves the intended destination.",
  ],
  [
    "Streaming chat",
    "Consume framed events, buffer incomplete frames and support cancellation.",
    "Split one event across chunks and verify a canceled response cannot modify a new message.",
  ],
  [
    "File processor",
    "Stream CSV rows to validated JSON without retaining all rows. Include line numbers in errors.",
    "Test quoted commas, missing headers and a malformed final row.",
  ],
  [
    "FastAPI CRUD",
    "Implement create, read, update and delete for documents with separate response models.",
    "Test a missing id, invalid body and duplicate title using TestClient.",
  ],
  [
    "Document API",
    "Store revisions in PostgreSQL with a unique document-version constraint.",
    "Simulate concurrent edits. Preserve the winner and report the conflict.",
  ],
  [
    "Role permissions",
    "Map viewer and editor privileges to document operations in a service.",
    "Test two synthetic users and deny every unspecified operation.",
  ],
  [
    "RAG search",
    "Index synthetic paragraphs with immutable source ids. Rank and return three authorized passages.",
    "Check recall against ten labeled questions and include an empty corpus.",
  ],
  [
    "Request budget",
    "Implement a token bucket using an injected clock. Bound per-client state.",
    "Test burst capacity, one second of refill and a backward clock change.",
  ],
  [
    "Ingestion worker",
    "Model queued, running, completed and failed states. Persist an idempotency key.",
    "Replay a job after interruption and verify one indexed document.",
  ],
];
export const designs = [
  [
    "URL shortener",
    "Estimate read traffic, design collision handling, cache redirects and expire links.",
    "Define a key allocator and storage interface. Test simultaneous allocation.",
  ],
  [
    "Team notifications",
    "Support email and in-app delivery with preferences and retry policies.",
    "Use a delivery strategy per channel and an outbox. Model duplicate delivery.",
  ],
  [
    "Document search",
    "Separate asynchronous ingestion from online retrieval and enforce tenant boundaries.",
    "Specify chunk and ranking interfaces. Test a deleted source.",
  ],
  [
    "Rate limiter",
    "Compare centralized counters and local quotas during a network partition.",
    "Inject a clock into a token bucket. State thread safety assumptions.",
  ],
  [
    "Streaming assistant",
    "Plan concurrent connections, cancellation, backpressure and cost limits.",
    "Model partial messages as a state machine and test reconnect.",
  ],
  [
    "Offline notes",
    "Plan incremental sync, tombstones, authorization and version history.",
    "Write a three-way merge policy and test concurrent changes to one paragraph.",
  ],
];
