# Local verification · 13 December 2026

| Check | Result |
|---|---|
| Angular production build with relative base | Passed in 4.088 seconds. Initial 256.70 kB, estimated transfer 70.61 kB. Academy lazy chunk 186.34 kB raw. Additional lazy chart and Supabase code. |
| Local startup | One Edge run measured 1,006 ms to a visible dashboard including harness wait. No network throttling or Lighthouse score. |
| ESLint | Passed configured checks. Limited ruleset. |
| Vitest | 15 passed including date, 288-hour budget, recall, progress, elapsed time, import validation, conflict handling and three mocked cloud cases. |
| Browser | 14 Playwright tests passed in 28.6 seconds on headless Edge. Includes navigation, deep topic and review, note refresh, backup replacement, search, timers, theme, offline reload, trackers and all 18 weekly bundles. |
| Responsive | 320, 375, 768, 1024 and 1440 px viewport checks passed on selected routes. Dashboard screenshots inspected at 320 and 1440. No physical device run. |
| Accessibility | Automated dashboard axe scan passed the selected WCAG tags. Full manual keyboard, screen-reader and WCAG 2.2 audit pending. |
| Examples | 66 JavaScript and 66 Python solution fixtures passed, plus nine Python lesson examples. Node and Pyodide, one input per implementation. |
| Content | 120 distinct daily explanations, 602 distinct notes on days 2–112, ten Day 1 topic blocks and eight review days. 101 distinct daily reading links returned HTTP 200. |
| Database | All 17 RLS tables passed local PGlite tests using a stand-in auth schema. Two identities, attempted unauthorized reads, inserts, updates and deletes, owner visibility and self-deletion checked. |
| Security | npm audit reported zero known vulnerabilities. Raw HTML suppression in Markdown preview and malformed backup checks exercised. No comprehensive security review. |

No live Supabase project, authenticated GitHub remote, production publication, native Python setup, mobile hardware or additional browser engines were used. Hosted email delivery, account lifecycle and actual device-to-device restoration remain unverified. See IMPLEMENTATION_STATUS.md for open items.
