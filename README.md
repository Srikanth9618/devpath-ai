# DevPath AI

My Personal AI Engineering Learning Academy

Learn. Practice. Validate. Master.

A personal 120-day engineering study workspace for an experienced Angular developer moving into Python, backend services and AI products. Use it for daily reading, independent exercises, spaced recall, job preparation and portfolio planning. This local release has working guest workflows and concise curriculum coverage. See [implementation status](IMPLEMENTATION_STATUS.md) and [content review](CONTENT_REVIEW.md) for gaps. Study results do not establish professional experience or guarantee job offers.

## Start on this Windows machine

Double-click start.cmd in D:\AIRoadMap and open http://127.0.0.1:4173/ in Edge. Keep the terminal open while using the preview. Ctrl+C stops the server. Reuse the same browser profile and address to see the same guest data. Use Settings to choose your start date, theme and study times. The dashboard uses Indian Standard Time.

The workspace includes an untracked portable Node 24 runtime and MinGit. In PowerShell from this folder you can use

```powershell
$env:Path = "$PWD\runtime;$PWD\runtime\git\cmd;$env:Path"
node -v
npm.cmd run build
node preview.mjs
```

On a fresh checkout install Node 24 with npm and Git. Run the following from the repository root.

```powershell
npm.cmd ci
node generate.mjs
npm.cmd start
```

The development server normally uses http://localhost:4200/ and has a different storage origin. The service worker is enabled on HTTPS and on the production preview at port 4173. Run a production build after changing content or config. Do not open index.html via file URLs.

## Using the academy

1. Open Today, choose a concept, study its note, then close the explanation and attempt the exercise independently.
2. Save your understanding in Personal notes. Use Save version for a checkpoint. The Markdown preview removes raw HTML, external images and clickable links. Markdown formatting does not execute scripts.
3. Use DSA and Interviews to practice before revealing answers. English uses a speaking prompt and written reflection. Use your device recorder for recording. Lab includes machine coding, validation and system design assignments. Code is for reading and independent practice. The client does not execute learner code.
4. Mark a day complete to schedule recall. Concept, DSA and interview practice also have their own review cards. Revision ratings move through 1, 3, 7, 14 and 30 days. Completion and practice are self-reported. The study streak counts consecutive dates with logged sessions ending today.
5. Projects tracks the separate CodeTrust AI portfolio. Use public or synthetic data and enter only measured results. Career tracks Hyderabad applications, follow-ups and annual versus one-time pay. Employer links do not indicate openings.

Use Analytics to compare weekly and 28-day summaries and review evidence for each skill. Recovery previews a shifted plan before applying it. Browser reminders require permission and an open app. Export ICS for calendar reminders outside the app.

## Architecture and folders

- src/main.ts boots standalone Angular with hash navigation. src/academy.ts, its template and styles implement the learning workspace. src/model.ts contains calculations and import checks. src/cloud.ts manages IndexedDB and optional Supabase synchronization.
- outline.json lists days and projects. concepts.json stores focused concept notes. src/content.ts holds Day 1 examples, tracks and lab data. lessons.txt stores daily question, explanation and exercise. resources.json stores direct reading links. dsa.json and solutions.json contain problem material. milestones.txt stores project steps and acceptance checks.
- generate.mjs validates source records and emits public/index.json and weekly bundles. The public folder is copied to dist/devpath/browser. Never put secrets or backups there.
- supabase/migrations contains the database setup. tests contains Playwright workflows. Unit tests live beside the logic. The CI and Pages workflow is in .github/workflows.

See [architecture](ARCHITECTURE.md) for data flow and future service boundaries.

## Updating the curriculum

Keep day and topic order stable because persisted note keys include both day and zero-based topic position. To revise an existing concept, preserve its title in outline.json and update its entry in concepts.json. To add a concept append the title, add its unique note and adjust the explicit concept count in generate.mjs after reviewing the change. For Day 1 also extend dayOne and expected outputs in verify.mjs. Never reorder existing topics without a key migration.

In cases-*.txt keep each day number followed by one question~answer pair per topic, separated by vertical bars. Maintain daily examples in examples-*.json, topic URLs in topic-links.json and additional DSA fixtures in dsa-walkthroughs.json. Keep one line per day in lessons.txt with fields separated by a vertical bar. Match problem titles exactly across both DSA files. Run generation, the example verifier and the browser suite after changes. Update CONTENT_REVIEW.md separately for technical review. Generated fields alone cannot establish accuracy.

## Quality checks

```powershell
npm.cmd run lint
npm.cmd test
node check-db.mjs
node verify.mjs
node links.mjs
npm.cmd audit
npm.cmd run build -- --base-href ./
npm.cmd run e2e
```

On Windows the tests use installed Edge. On Linux run npx playwright install --with-deps chromium first. verify.mjs runs repository-owned examples with Node, Pyodide and PGlite. It must never consume untrusted backups. links.mjs needs network access and records HTTP results in links.json. See TEST_REPORT.md for executed results.

## Accounts, deployment and configuration

See [DEPLOYMENT.md](DEPLOYMENT.md) for SQL, email redirects, Pages and manual verification. No environment variables or paid model key are required. public/config.json is blank by default. Only a public Supabase URL and publishable client key belong there.

## Backup and troubleshooting

Guest records are local to one origin and browser profile. Private browsing, storage eviction or clearing browser data can remove them. Export all data from Settings to a private location before changing origins, profiles or devices. JSON version 1 is the restorable format. Markdown, CSV and ICS are supplementary exports. Merge preserves divergent main notes. Replace downloads a safety copy and requests confirmation. Imports currently accept files up to 10 MB. Check that the browser allowed the download. Local data and exports are unencrypted.

If data appears missing check the address, profile and account first. If an update is stale, close other tabs and reload after the service worker installs. Export before removing site storage. For sync errors check connectivity, project URL, redirects and both migrations, then use Sync now. Avoid simultaneous editing in multiple tabs. Keep a private offline copy before testing account deletion.

For a future FastAPI service place an authenticated adapter behind a separate interface for evaluation or tutoring. Keep provider keys server-side, make upload opt-in and retain the offline guest path.
