const extraLabs = [
  [
    "FastAPI · ownership",
    "return repo.find(doc_id)",
    "A global lookup does not restrict a resource to the authenticated viewer. Resolve ownership in the trusted data access layer.",
  ],
  [
    "TypeScript · zero and null",
    "const amount = (x: any) => x || 100",
    "Zero becomes 100 and arbitrary truthy values pass. Narrow an unknown value before use.",
  ],
  [
    "JavaScript · upload failures",
    "files.forEach(async file => await upload(file))\nshowSuccess()",
    "forEach ignores returned promises. Completion is announced too early and rejection may be unhandled.",
  ],
  [
    "SQLAlchemy · list performance",
    "docs = session.scalars(select(Document)).all()\nreturn [d.chunks for d in docs]",
    "Loading each relationship separately adds a query per document. The original query also lacks ownership and limits.",
  ],
  [
    "Agents · execution scope",
    "return tools[proposal.name](**proposal.args)",
    "The proposal chooses the callable and arguments without an application decision. Restrict the registry and check the resource.",
  ],
  [
    "AI · invalid output",
    'return parsed.source_id or "source-1"',
    "The fallback invents evidence. Treat missing or malformed output as an explicit failure.",
  ],
  [
    "PostgreSQL · search contract",
    'query = "SELECT * FROM documents WHERE title = " + title',
    "Caller text becomes SQL syntax. The read is unbounded and omits authorization.",
  ],
  [
    "Angular · listener lifetime",
    'input.addEventListener("input", onInput)',
    "The handler can outlive its owning view when the input is retained. Release it with the component lifecycle.",
  ],
];
export const tracks: Record<string, number[]> = {
  Python: [1, 14],
  Backend: [15, 28],
  "AI Engineering": [29, 56],
  Frontend: [57, 63],
  "System Design": [85, 98],
};
export const fields = [
  "Company",
  "Role",
  "Location",
  "Job URL",
  "Skills",
  "Gaps",
  "Salary range",
  "Application date",
  "Referral",
  "Recruiter",
  "Interview date",
  "Follow-up date",
  "Questions",
  "Notes",
  "Outcome",
  "Offer",
];
export const stages =
  "Interested|Preparing|Applied|Referral requested|Recruiter screening|Coding assessment|Technical interview|Managerial interview|HR discussion|Offer received|Rejected|Withdrawn".split(
    "|",
  );
export const portals = [
  "careers.servicenow.com",
  "careers.microsoft.com",
  "careers.salesforce.com",
  "www.amazon.jobs",
  "www.google.com/about/careers",
  "careers.oracle.com",
  "www.uber.com/careers",
  "careers.qualcomm.com",
  "careers.jpmorgan.com",
  "www.wellsfargojobs.com",
  "careers.amd.com",
  "careers.amgen.com",
];
export const dayOne = [
  [
    "Install Python 3 from python.org. On Windows open a new terminal and check the launcher. Multiple installed versions can cause an editor and terminal to use different packages. Compare executable paths before reinstalling.",
    'py -3 --version\npy -3 -c "import sys; print(sys.executable)"',
    "https://docs.python.org/3/using/windows.html",
  ],
  [
    "At the interactive prompt each expression is evaluated immediately. A script runs top to bottom. CPython compiles source into bytecode before evaluation. A syntax error prevents the module from starting.",
    'print("Ready")  # Save as app.py, run py app.py',
    "https://docs.python.org/3/tutorial/interpreter.html",
  ],
  [
    "Assignment binds a name to a value. Reassigning a name leaves other bindings alone. Unlike a TypeScript declaration, no let or const keyword is required. Use descriptive snake_case names.",
    "current_ctc = 14\nprevious = current_ctc\ncurrent_ctc = 25\nprint(previous)  # 14",
    "https://docs.python.org/3/tutorial/introduction.html#numbers",
  ],
  [
    "int represents whole numbers, float approximates real numbers, str holds Unicode text and bool represents truth. None indicates absence. For exact money arithmetic choose integer minor units or Decimal constructed from strings.",
    "print(5 / 2, 5 // 2, 5 % 2)  # 2.5 2 1",
    "https://docs.python.org/3/library/stdtypes.html#numeric-types-int-float-complex",
  ],
  [
    "type reports the concrete class. isinstance accepts subclasses. A boolean is also an integer in Python, so a positive quantity validator may need to reject bool explicitly.",
    "print(type(14).__name__, isinstance(True, int))  # int True",
    "https://docs.python.org/3/library/functions.html#isinstance",
  ],
  [
    "input removes the trailing newline and returns text. Conversion may raise ValueError. Keep reading separate from calculations to make unit tests independent of the keyboard.",
    'raw = input("Annual CTC: ")\nprint(f"Entered {raw!r}")',
    "https://docs.python.org/3/library/functions.html#input",
  ],
  [
    "Types belong to objects. Rebinding a name can change which operations are available. An annotation helps static analysis but does not convert a string at runtime.",
    'amount = "14"\namount = int(amount)\nprint(amount * 2)  # 28',
    "https://docs.python.org/3/reference/datamodel.html#objects-values-and-types",
  ],
  [
    "JavaScript may coerce a numeric operand to text during addition. Python rejects mixed string and integer addition. Convert explicitly after validating the input contract.",
    'print(int("14") + 1)  # 15\n# JavaScript: "14" + 1 produces "141"',
    "https://docs.python.org/3/tutorial/introduction.html#text",
  ],
  [
    "Big O describes how work grows with input size. Reading every salary once takes linear time for fixed-size values. Keeping one running total uses constant auxiliary space under the same assumption. Two consecutive passes still grow linearly.",
    "total = 0\nfor pay in [14, 25]:\n    total += pay\nprint(total)  # 39",
    "https://wiki.python.org/moin/TimeComplexity",
  ],
  [
    "Subtract the original annual pay, divide by that same baseline and multiply by 100. Reject a nonpositive baseline. Round at display time. Test no change, a decrease and zero. Compare recurring components on the same annual basis.",
    'def growth(old, new):\n    if old <= 0:\n        raise ValueError("Invalid baseline")\n    return (new - old) * 100 / old\n\nprint(f"{growth(14, 25):.2f}%")  # 78.57%',
    "https://docs.python.org/3/tutorial/inputoutput.html#formatted-string-literals",
  ],
];
export const labs = [
  [
    "Python · state isolation",
    "def collect(x, rows=[]):\n    rows.append(x)\n    return rows",
    "Call twice without rows. The default list survives across calls. Use None and allocate inside the function. Assert independent results.",
  ],
  [
    "Angular · stale responses",
    "query.subscribe(q => api.search(q).subscribe(show))",
    "A slower previous request can overwrite results. Use switchMap and lifecycle cancellation. Test reversed response order.",
  ],
  [
    "RAG · evidence",
    'return answer if citations else "Unknown"',
    "A nonempty list proves no support. Resolve permitted ids, verify each claim against its span and abstain for missing evidence. Test irrelevant passages.",
  ],
  [
    "SQL · aggregation",
    "SELECT c.id, count(*) FROM customers c LEFT JOIN orders o ON c.id=o.customer_id GROUP BY c.id",
    "An unmatched customer contributes one padded row. Count o.id instead and test a customer with no orders.",
  ],
  [
    "LLD · delivery",
    "sendEmail(order)\nmarkSent(order)",
    "A crash between operations can cause duplicate delivery. Persist an outbox record with the order and use an idempotent delivery key. Test recovery.",
  ],
  [
    "HLD · caching",
    "cache[documentId] = summary",
    "A shared entry may cross tenant boundaries or become stale. Authorize each read and scope keys by tenant and version. Test permission changes.",
  ],
  ...extraLabs,
];
