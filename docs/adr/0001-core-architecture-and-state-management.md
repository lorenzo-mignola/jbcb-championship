# 0001. Core Architecture and State Management

## Status

Accepted

## Context

Tournament judo software requires millisecond-level responsiveness for table judges, a synchronized secondary display for spectators, reliable multi-mat concurrent operations, and strict administrative access controls. Additionally, judo match scoring involves complex reactive transitions (countdown timers, hold-down clocks, automatic technical score escalations, Golden Score transitions, and immediate victory halts) alongside tournament progression algorithms across round-robin pools and double-elimination brackets.

## Decision

We adopted a reactive full-stack architecture pairing **SvelteKit 3 + Svelte 5 runes** on the frontend with **Firebase Firestore** on the backend:

1. **Framework & Hosting**: Deployed on Vercel via `@sveltejs/adapter-vercel`, utilizing SvelteKit 3 and Svelte 5 runes (`$state`, `$derived`, `$effect`) for fine-grained client reactivity without heavy external state libraries.
2. **Client-Side Match Engine & Local Mirroring**: Match scoring (`MatchState`, `TimerState`, `OsaekomiState`) executes entirely on the client as a reactive state machine. State mutations use `Immer` drafts for immutability. Live match state, scores, active timers, and upcoming match metadata are mirrored to browser `localStorage` (`localStorageMatchState`) to drive the synchronized **Spectator Scoreboard** (`/view`) on a secondary screen/tab on the same device, and to queue failed save payloads (`jbcb-championship-error`) if a network error occurs on finalization. Reloading or leaving the match page resets live match state from server data rather than restoring from `localStorage`.
3. **Database & Authorization**: Tournament categories, judoka, and completed match records are stored in Firebase Firestore (`categories` collection) using the Firebase Admin SDK. Authentication uses `Better-Auth` with a Firestore adapter and Google Social OAuth, backed by a strict server-side hook whitelist (`allowed_accounts` collection, requiring `enabled: true`) that protects all administrative, scoring, and editing routes while keeping `/view`, `/login`, `/error`, and `/api/auth/*` public.
4. **Tournament Grid Generation**: Pure deterministic models generate competition grids (`singlePool` using Berger round-robin rotation, `doublePool` with crossover semifinals, and `brackets` with full repechage paths), dynamically recalculating standings upon match completion.

## Consequences

- **Positive**: Zero latency during live match scoring; table judges never experience network lag when triggering points or stopping timers.
- **Positive**: Zero-infrastructure real-time mirroring to the `/view` **Spectator Scoreboard** on a second monitor/projector via browser `localStorage` events without requiring WebSockets or Firestore realtime listeners.
- **Positive**: Clean separation between pure domain tournament calculation models and UI presentation layers.
- **Trade-off**: Results are persisted to Firestore only when the judge explicitly finalizes the match; reloading or closing the scoring tab mid-match discards unsaved points and resets timers.
- **Trade-off**: The `/view` **Spectator Scoreboard** must run in the same browser profile/device as the table judge tab because synchronization relies on `localStorage`.
- **Trade-off**: Firestore Admin credentials and Google OAuth client secrets are strictly required in the runtime environment for administrative access.
