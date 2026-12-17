# DevPath AI implementation status

Local guest release implemented and tested. The full definition of done remains in progress. The working tree includes production sources, curriculum, a portable Windows launcher and a local Git repository. See REQUIREMENTS.md for the section register and CURRICULUM_STATUS.md for all 120 daily records.

## Tested locally

- Hash navigation, day and concept pages, local progress, bookmarks, Markdown notes, persistence and review
- Search, selected practice flows, project and career data, timers, theme, JSON backup round trip and offline access
- Production compilation, daily structural checks, example execution, dependency audit and embedded database policies

## Implemented with limited verification

Study schedule suggestions and quick modes, project checklists, English prompts, self-scoring assessments, Markdown and CSV exports, ICS reminders, dark theme, job portals, compensation, analytics and PWA configuration. No paid LLM or employer data is needed.

## Expanded release

- Topic scenarios, daily executable examples, interactive diagrams, DSA traces and review challenges
- Specialized revision queues, practice history, schedule recovery, optional open-app reminders and calendar exports
- Combined search filters, milestone navigation, weekly and monthly insights and evidence for eleven skills
- Atomic local updates, cross-tab notifications, field reconciliation, optional Google login and a second SQL migration

## Remaining work

1. Complete the independent content review and individual topic expansion in CONTENT_REVIEW.md. Track daily results in CURRICULUM_STATUS.md.
2. Verify live email, OAuth, two-device synchronization, conflict resolution and deletion with disposable accounts. Supabase configuration is absent. An authorized repository is needed for Pages. See DEPLOYMENT.md.
3. Run Firefox and WebKit on a compatible host, test on physical mobile devices and perform a full accessibility review. Check PWA installation and upgrades, large backups, extended offline sessions and non-JSON exports.
4. Further separate shared academy routes and introduce stricter typed domain records. Test long-running adaptive schedules with varied study histories.

## Limitations

Keep private JSON backups. Guest data can be evicted. Non-note changes to the same field can overwrite each other. Topic identifiers depend on stable positions. Reminders need the app open or a calendar import. Timers attribute sessions to the stop date. Readiness uses self-reported evidence. No salary or hiring outcome is guaranteed.

## DevPath 2.0 continuation checkpoint

Guided practice is available at #/Guided/DAY/TOPIC (topic is zero-based). The dashboard links directly to speaking, DSA, engineering and recall. Every lesson links to guided practice and has a four-field personal memory card. Guided answers and cards use additive validated fields in the existing IndexedDB and backup schema. No migration rewrites existing records.

Coverage is structural across 120 days. The guided exercises reuse existing topic scenarios, daily implementations, executable examples and interview questions. Independent editorial review remains pending. The enhanced English, DSA, debugging, architecture, AI review, weekly assessments, evidence-based mastery, adaptive revision and complete interface redesign still require work against the 2.0 brief. Next implement interactive debugging with tested faults and fixes, then validate original activities day by day. Existing per-day review status remains in CURRICULUM_STATUS.md.

## Version 2.0.1

All 120 daily labs now present a faulty variant of that day's executable example, a private diagnosis field and a reference repair. verify.mjs runs both versions. Guided practice includes three reference levels and seven Week 1 Angular transfer exercises. DSA and English include saved rehearsal fields. English supports opt-in local microphone playback and download. Revision suggests up to five due cards ordered by recall difficulty. Assessments surface learner-written evidence. These are self-reported artifacts. Independent pedagogical review, complete per-concept depth and live device/account acceptance remain outstanding.