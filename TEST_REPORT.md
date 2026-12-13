# Local verification · 13 December 2026

| Check | Result |
|---|---|
| Angular production build with relative base | Passed in 4.368 seconds. Initial 270.12 kB, estimated transfer 73.75 kB. Academy lazy chunk 229.40 kB raw. Additional lazy chart and Supabase code. |
| Local startup | An earlier Edge run measured 1,006 ms to a visible dashboard including harness wait. No network throttling or Lighthouse score. |
| ESLint | Passed configured checks. Limited ruleset. |
| Vitest | 20 passed including date, 288-hour budget, recall, progress, elapsed time, import validation, conflict handling and three mocked cloud cases. |
| Browser | Playwright 19 passed (44.5s) on headless Edge. Includes keyboard diagram controls, cross-tab persistence, practice history, evidence, combined search, navigation, deep topic and review, note refresh, backup replacement, search, timers, theme, offline reload, trackers and all 18 weekly bundles. |
| Responsive | 320, 375, 768, 1024 and 1440 px viewport checks passed on selected routes. Dashboard screenshots inspected at 320 and 1440. No physical device run. |
| Accessibility | Automated dashboard axe scan passed the selected WCAG tags. Full manual keyboard, screen-reader and WCAG 2.2 audit pending. |
| Examples | 264 DSA checks across 66 Python and JavaScript pairs with two inputs each. Nine Day 1 snippets and all 120 daily examples passed using Node, Pyodide and embedded PostgreSQL. |
| Content | 620 scenario questions, 241 topic link placements, 120 distinct daily explanations, 602 distinct notes on days 2–112, ten Day 1 topic blocks and eight review days. 101 distinct daily reading links returned HTTP 200. |
| Database | All 17 RLS tables passed local PGlite tests using a stand-in auth schema. Both migrations, legacy conversion, stale version rejection, two identities, attempted unauthorized reads, inserts, updates and deletes, owner visibility and self-deletion checked. |
| Security | npm audit reported zero known vulnerabilities. Raw HTML suppression in Markdown preview and malformed backup checks exercised. No comprehensive security review. |

The new DSA fixture moved the first code block. The weekly browser test now targets the expanded solution section. Firefox and WebKit could not launch locally. Windows Application Control explicitly blocked Firefox. A separate Linux CI job is configured.

No live Supabase project, authenticated GitHub remote, production publication, native Python setup, mobile hardware or additional browser engines were used. Hosted email delivery, account lifecycle and actual device-to-device restoration remain unverified. See IMPLEMENTATION_STATUS.md for open items.
