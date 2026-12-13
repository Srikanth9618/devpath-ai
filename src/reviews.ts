export const checklist = [
  "Restate the business rule with a passing and a failing input.",
  "Identify the owner of state, authorization and durable effects.",
  "Trace execution through success, absence, duplicate and failure.",
  "Inspect type boundaries and run the appropriate static checks.",
  "Exercise empty values, exact limits, ordering and concurrent edits.",
  "Write a small regression test that fails on the original behavior.",
  "Verify real serialization, persistence and provider contracts.",
  "Repeat the user journey in the browser and reload after saving.",
  "Verify identity, resource scope and safe output with synthetic accounts.",
  "Measure query count, latency and memory against the same workload.",
  "Review changed packages, lockfiles, source and audit findings.",
  "Define one observable failure signal and a rollback condition.",
  "Preserve the failing fixture in CI and record follow-up ownership.",
];
export const drills = [
  [
    "High",
    "Each call without an explicit list must get independent state.",
    "Run collect(1) then collect(2). The second result must be [2].",
    "When is the default expression evaluated?",
    `def collect(x, rows=None):
    if rows is None:
        rows = []
    rows.append(x)
    return rows`,
    "Test repeated calls and an explicitly supplied empty list. Flag mutable defaults in static analysis.",
  ],
  [
    "High",
    "Render only the latest query while the component exists.",
    "Issue A then B. Resolve B before A and destroy the view. Only B should appear.",
    "Count active subscriptions before and after navigation.",
    `query.pipe(
  debounceTime(200),
  distinctUntilChanged(),
  switchMap(q => api.search(q).pipe(catchError(() => of([])))),
  takeUntilDestroyed(destroyRef)
).subscribe(show)`,
    "Use controlled observables for reversed completion and destruction. In a real view distinguish an error from an empty result.",
  ],
  [
    "High",
    "Every displayed factual claim must have verified support.",
    "Use a valid-looking id missing from the authorized passage map. The response must abstain.",
    "A nonempty array proves only that a value was returned.",
    `def display(claims, permitted, supports):
    if not claims: return "Unknown"
    for text, key in claims:
        if key not in permitted or not supports(text, permitted[key]):
            return "Unknown"
    return " ".join(text for text, key in claims)`,
    "Test invented ids, unrelated real passages and supported claims. The injected support checker needs independent evaluation.",
  ],
  [
    "Medium",
    "Include customers with no orders and count each matched order once.",
    "Seed a customer with no orders and one with two. Expect counts zero and two.",
    "Which columns become null after the join?",
    `SELECT c.id, COUNT(o.id)
FROM customers c LEFT JOIN orders o
ON c.id = o.customer_id
GROUP BY c.id`,
    "Test a non-null child primary key. Adding further one-to-many joins can multiply counts, so preaggregate when necessary.",
  ],
  [
    "High",
    "Persist one notification intent per order across retry.",
    "Interrupt processing after provider success but before local acknowledgment. Replay must not send twice.",
    "Which changes share one transaction and which are external?",
    `with db.transaction():
    orders.save(order)
    outbox.insert_if_absent(order.id, order.message)
# Separate worker. Provider must honor idempotency keys.
provider.send(message, idempotency_key=order.id)
outbox.ack(order.id)`,
    "Simulate lost acknowledgments and concurrent delivery. Without provider deduplication reconcile outcomes before replay.",
  ],
  [
    "Critical",
    "Serve only current summaries visible to the requesting actor.",
    "Use two isolated synthetic organizations with the same document number. Verify separate results and denial after revocation.",
    "Which identities and versions distinguish entries?",
    `doc = repository.require_visible(actor, document_id)
key = (actor.tenant, actor.id, doc.id, doc.version)
return cache.get_or_compute(key, lambda: summarize(doc))`,
    "Check authorization on every path. Test stale content after an edit and access after role removal.",
  ],
  [
    "High",
    "The document endpoint returns only an owned document.",
    "Create one document as A. A read by B must return missing or denied.",
    "Which value comes from the verified session?",
    `@app.get("/docs/{doc_id}", response_model=DocumentOut)
def read(doc_id: int, actor=Depends(current_actor)):
    row = repo.find_owned(actor.id, doc_id)
    if row is None:
        raise HTTPException(status_code=404)
    return row`,
    "Verify positive and negative ownership, malformed ids and the serialized field list. Repeat at database policy level.",
  ],
  [
    "Medium",
    "Keep a valid zero amount and reject invalid numeric input.",
    "Send 0, null, a numeric string and NaN. Only zero is a valid amount in this fixture.",
    "Compare a truthiness test with a type guard.",
    `function amount(x: unknown): number {
  if (typeof x !== "number" || !Number.isFinite(x) || x < 0)
    throw new Error("Invalid amount")
  return x
}`,
    "Exercise zero, a negative value, Infinity and a positive number. Parse currency units explicitly at the boundary.",
  ],
  [
    "High",
    "Wait for every result and report failed documents.",
    "Make the middle upload reject. The client must not report unconditional success.",
    "What promise does forEach return?",
    `const outcomes = await Promise.allSettled(files.map(upload))
const failed = files.filter((_, i) =>
  outcomes[i].status === "rejected")
showResult({ attempted: files.length, failed })`,
    "Use three controlled uploads with reversed completion order. Limit concurrency for large inputs.",
  ],
  [
    "Medium",
    "Load parent rows and children with a bounded number of database requests.",
    "Load 100 documents and count queries before and after serialization.",
    "Which attribute triggers lazy loading?",
    `stmt = (select(Document)
        .where(Document.owner_id == actor.id)
        .options(selectinload(Document.chunks))
        .limit(100))
docs = session.scalars(stmt).all()`,
    "Assert the query count for a fixed small batch. Larger sets may require several child queries. Select only necessary columns.",
  ],
  [
    "Critical",
    "Permit at most one authorized read operation in this workflow.",
    "Provide a proposal outside the permitted set. No transport call may occur.",
    "Model selection does not convey permission.",
    `def run(proposal, actor):
    if proposal.name != "lookup":
        raise PermissionError()
    args = LookupArgs.model_validate(proposal.args)
    return repo.require_visible(actor, args.document_id)`,
    "Verify unknown tools, invalid argument shape and denied reads. Use strict schemas, bounded invocation and authorized output projections.",
  ],
  [
    "High",
    "A model failure must not silently create a fabricated citation.",
    "Simulate malformed output, an empty source and a timeout. Each should produce an unavailable state.",
    "Which failures can safely produce a real source?",
    `try:
    parsed = Answer.model_validate_json(raw)
except ValidationError:
    return {"state": "invalid"}
if parsed.source_id not in permitted:
    return {"state": "unsupported"}
return verify_support(parsed, permitted[parsed.source_id])`,
    "Test valid JSON with unrelated evidence. Handle provider timeouts separately at the adapter boundary and measure refusal quality.",
  ],
  [
    "High",
    "Only bounded, parameterized document searches are allowed.",
    "Query a title containing an apostrophe and request an excessive limit. Preserve the literal title and bound result size.",
    "Separate query syntax from caller values.",
    `rows = connection.execute(
    "SELECT id FROM documents WHERE owner_id=%s AND title=%s LIMIT %s",
    (actor.id, title, min(max(limit,1),100))
).fetchall()`,
    "This example uses a psycopg-style connection. Validate integer limits before execution and verify an isolated account cannot see other owners.",
  ],
  [
    "Medium",
    "Autocomplete listeners must be removed on component destruction.",
    "Mount and destroy the editor ten times. One input event in the last active editor should trigger one handler.",
    "Count retained listeners and captured state.",
    `const controller = new AbortController()
input.addEventListener("input", onInput, {signal: controller.signal})
destroyRef.onDestroy(() => controller.abort())`,
    "Dispatch an event after destruction and assert no callback. Preserve a lifecycle regression test when replacing the input component.",
  ],
];
