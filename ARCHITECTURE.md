# Architecture

The Angular 22 standalone root loads one academy feature through a hash route. Feature selection is handled in Academy using route segments. Search uses a reactive control with RxJS debounce. The client loads a catalog and an active week, fetching all weeks for full text search or revision. Angular service worker prefetches public assets for offline use. Chart.js and the optional Supabase SDK load dynamically.

IndexedDB stores a local snapshot per identity. Atomic updates and BroadcastChannel coordinate tabs. Cloud writes are debounced. The academy_sync RPC locks per identity, checks the expected version and applies changed fields to domain tables under row-level security. It returns the current dataset. reconcile.ts uses a common base to combine independent edits and retain divergent primary notes for resolution. Same-field changes outside those notes can overwrite each other.

learning.ts calculates practice cards and recovery dates. search.ts combines filters and builds links to results. insights.ts displays period summaries and evidence from the assessment rubric. flow.ts renders interactive diagrams.

Only browser data for the signed-in identity is loaded. Account data in IndexedDB is still accessible to someone with local browser storage access. The server authorizes every row using auth.uid(). delete_self has an empty search path and targets the authenticated identity. The local database test substitutes simulated identities for the hosted authentication system.

Use the domain functions in model.ts for testable calculations. A future refactor should move each major view into independent route components and introduce typed repositories for individual data domains. A future FastAPI adapter should accept only user-selected data with server-side authorization. A tutor must remain optional.
