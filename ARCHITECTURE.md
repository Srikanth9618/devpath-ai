# Architecture

The Angular 22 standalone root loads one academy feature through a hash route. Feature selection is handled in Academy using route segments. Search uses a reactive control with RxJS debounce. The client loads a catalog and an active week, fetching all weeks for full text search or revision. Angular service worker prefetches public assets for offline use. Chart.js and the optional Supabase SDK load dynamically.

The browser stores a record keyed by guest or auth user id using idb-keyval. A snapshot contains keyed string fields, synchronization version and dirty flag. Writes persist locally first. On a cloud update the client checks the remote version, uses a conditional update and preserves pending edits when it loses a race. Conflicting primary notes are kept separately. Other fields use snapshot merge priority. This is a coarse-grained conflict model. It has no per-device event log or transactional multi-tab coordination.

Only browser data for the signed-in identity is loaded. Account data in IndexedDB is still accessible to someone with local browser storage access. The server authorizes every row using auth.uid(). delete_self has an empty search path and targets the authenticated identity. The local database test substitutes simulated identities for the hosted authentication system.

Use the domain functions in model.ts for testable calculations. A future refactor should move each major view into independent route components and introduce typed repositories for individual data domains. A future FastAPI adapter should accept only user-selected data with server-side authorization. A tutor must remain optional.
