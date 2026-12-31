# System Architecture - JBCB Championship

Technical specification and architectural guide for the JBCB Championship tournament management system.

---

## 1. High-Level Architecture

The system is designed as a hybrid full-stack web application powered by **SvelteKit 3** and deployed to **Vercel** (Node.js 26 runtime). It pairs a zero-latency reactive client engine for real-time match scoring with a serverless backend interacting with **Firebase Firestore**, plus a synchronized public **Spectator Scoreboard** (`/view`) driven via browser `localStorage`.

```mermaid
flowchart TD
    subgraph Client["Client Browser (Same Device / Profile)"]
        UI["Table Judge UI\n(Scoreboard, Categories, Brackets)"]
        MSE["Match State Engine\n(MatchState, TimerState, OsaekomiState)"]
        LS[("Browser LocalStorage\n(Live Mirror for /view & Error Queue)")]
        VIEW["Spectator Scoreboard (/view)\n(Public Fullscreen Display)"]

        UI <--> MSE
        MSE --> LS
        LS --> VIEW
    end

    subgraph Server["SvelteKit Server Runtime (Vercel Serverless)"]
        Hooks["hooks.server.ts\n(Session, Whitelist & Remote Request Guard)"]
        AuthRouter["Better-Auth Engine\n(Google OAuth)"]
        RemoteFunctions["Remote Functions (.remote.ts)\n(command: create, edit, saveMatch, moveJudoka\nquery: getNextMatches)"]
        AdminSDK["Firebase Admin SDK\n(Firestore Driver)"]

        Hooks --> RemoteFunctions
        Hooks --> AuthRouter
        RemoteFunctions --> AdminSDK
        AuthRouter --> AdminSDK
    end

    subgraph Database["Google Cloud Firestore"]
        CatCol[("Collection: categories\n(Tournaments, Categories, Matches)")]
        UserCol[("Collection: allowed_accounts\n(Admin Email Whitelist)")]
        AuthCol[("Collection: users / sessions\n(Better-Auth Data)")]

        AdminSDK <--> CatCol
        AdminSDK <--> UserCol
        AdminSDK <--> AuthCol
    end

    UI -. "RPC Remote Function Calls" .-> RemoteFunctions
```

---

## 2. Technology Stack

- **Application Framework**: [SvelteKit 3](https://kit.svelte.dev/) with [Svelte 5](https://svelte.dev/) utilizing runes (`$state`, `$derived`, `$effect`, `$props`).
- **Styling & UI Components**: [Tailwind CSS v4](https://tailwindcss.com/) alongside [Skeleton UI v5](https://skeleton.dev/) (`@skeletonlabs/skeleton`, `@skeletonlabs/skeleton-svelte`).
- **PWA & Browser Capabilities**: `@vite-pwa/sveltekit` (standalone installable PWA with `autoUpdate`), Screen Wake Lock API (`wake-lock.svelte`), and Fullscreen API (`full-screen.svelte`).
- **Database & Persistence**: [Firebase Admin SDK](https://firebase.google.com/docs/admin/setup) interacting directly with Google Cloud Firestore in native mode.
- **Authentication**: [Better-Auth](https://www.better-auth.com/) configured with the `better-auth-firestore` adapter and Google Social OAuth provider.
- **State Manipulation & Utilities**:
  - `immer` (`produce`): Deterministic immutable state mutations.
  - `ramda`: Functional composition, array sorting, and predicates.
  - `zod`: Strict runtime schema validation for judoka, matches, categories, and bracket rounds.
  - `@svelte-put/shortcut`: Keyboard shortcut bindings for table scoreboard actions.
  - `nanoid`: Collision-resistant unique ID generation for matches and competitors.
- **Testing & Tooling**:
  - `vitest` with `@testing-library/svelte` and `happy-dom`.
  - `@vitest/coverage-v8` for coverage analysis.
  - `svelte-check` and `typescript` (strict mode).
  - `eslint` configured with `@antfu/eslint-config`, `eslint-plugin-svelte`, and `eslint-plugin-better-tailwindcss`.

---

## 3. Data Architecture & Firestore Schema

All tournament data resides in Firestore under root collections managed via typed converters (`src/lib/server/db/firebase.ts`) behind repository interfaces (`src/lib/server/db/store.ts`, `src/lib/server/db/firestore-store.ts`):

### Collection: `categories`

Each document represents a competition category division within a tournament:

```typescript
interface CategoryBase {
  athletes: Judoka[];
  currentMatch: string | null;
  duration: number; // stored in tenths of a second (e.g., 4 min = 2400)
  id: string;
  matches: Match[];
  name: string;
  tournament: string;
  type: 'pool' | 'double_pool' | 'brackets';
}
```

#### Category Type Variants:

1. **`PoolCategory` (`type: 'pool'`)**:
   Standard round-robin structure where `matches` contains all pairings generated via the Berger rotation algorithm.
2. **`DoublePoolCategory` (`type: 'double_pool'`)**:
   Contains sub-pools and championship finals:
   ```typescript
   interface DoublePoolExtension {
     finalMatch: Match;
     pools: {
       A: Match[];
       aAthletes: Judoka[];
       B: Match[];
       bAthletes: Judoka[];
     };
     semifinals: [Match, Match];
   }
   ```
3. **`BracketsCategory` (`type: 'brackets'`)**:
   Contains structured double-elimination (Full Repechage) bracket rounds:
   ```typescript
   interface BracketsExtension {
     rounds: Array<{
       loser: Match[];
       repechage: Match[];
       winner: Match[];
     }>;
   }
   ```

### Collection: `allowed_accounts`

Role-based access control and approval state (`src/lib/types/account.type.ts`), keyed by normalized email (`allowed_accounts/{normalizedEmail}`):

```typescript
interface AccessAccount {
  createdAt: string;
  email: string;
  reviewedAt: string | null;
  reviewedBy: string | null;
  role: 'admin' | 'operator';
  status: 'approved' | 'pending' | 'preauthorized' | 'rejected' | 'revoked';
  updatedAt: string;
  userId: string | null;
}
```

User profile fields (`name`, `image`) are never duplicated in `allowed_accounts`; the `/admin` view resolves them on demand from Better-Auth's `users` collection via `userId`. Runtime authorization resolves accounts by `userId` (`getAccountForUser`) and requires `user.emailVerified === true` and `account.status === 'approved'`. See [ADR 0003](./adr/0003-role-based-access-control-and-approval-flow.md).

---

## 4. Client-Side Reactive Match Engine & Spectator Mirroring

Match execution operates as a dedicated client-side state machine. Because scorekeeping at the table cannot afford network latency, all countdowns, pin timers, point additions, and victory condition evaluations are computed synchronously in memory.

### 4.1 State Modules

1. **`MatchState` (`src/lib/state/match/match-state.svelte.ts`)**:
   - Manages active match points: `ippon`, `wazari`, `yuko`, and `shido` for `white` and `blue` judoka.
   - Evaluates victory conditions reactively via `$effect` in `watchWinnerOrLoser(type)`.
   - Supports undo/correction via `removeIppon`, `removeWazari`, `removeYuko`, and `removeShido`.
2. **`TimerState` (`src/lib/state/match/timer-state.svelte.ts`)**:
   - Manages the match clock running at 100ms intervals (tracking tenths of seconds).
   - Counts down from `duration` to `00:00`.
   - Automatically activates **Golden Score** mode when resumed at `00:00`, reversing the clock into an elapsed-time count-up.
3. **`OsaekomiState` (`src/lib/state/match/osaekomi-state.svelte.ts`)**:
   - Manages the active pin clock running at 1-second intervals.
   - Escalates points automatically:
     - **5s**: awards `Yuko` (in **Golden Score**, ends the contest immediately).
     - **10s**: revokes `Yuko` and awards `Waza-ari` (or triggers win if the judoka already holds a previous `Waza-ari`).
     - **20s**: revokes `Waza-ari` and awards `Ippon` (halting the match).
   - Supports **Mate** (main pause resetting unfinalized groundwork outside extra time), **Sonomama / Yoshi** (dedicated hold timer pause freezing both clocks together without losing hold time, and resuming both on play), and **Osae-komi Extra Time**.
4. **`localStorageMatchState` (`src/lib/state/match/local-storage-match-state.svelte.ts`)**:
   - Mirrors live match state (`jbcb-championship-match`, `jbcb-championship-time`, `jbcb-championship-osaekomi`, `jbcb-championship-osaekomi-type`, `jbcb-championship-golden-score`, `jbcb-championship-category-name`, `jbcb-championship-match-type`, `jbcb-championship-next-match`) to `localStorage` so the public **Spectator Scoreboard** (`/view`) stays synchronized in real time across tabs/windows on the same device.
   - Records failed Firestore save payloads in `jbcb-championship-error` when `saveMatchCommand` throws.
   - **Important**: Reloading or navigating away from the match page overwrites `MatchState` from server data and resets live `localStorage` keys on unmount; `localStorage` is **not** used for mid-match crash/reload recovery.
5. **Screen Wake Lock (`wake-lock.svelte`)**:
   - Acquires a browser `WakeLockSentinel` while a match screen is mounted (and re-acquires on tab visibility restoration) to prevent table devices from sleeping mid-contest.

---

## 5. Scoring & Victory Hierarchy

The match engine targets the **IJF Sport and Organisation Rules (August 2026)**. For the full rule-by-rule compliance matrix and known bugs/gaps (including _Osae-komi Extra Time_ edge cases, _Shido_ during active _Osae-komi_, and missing _Direct/Double Hansoku-make_, _Fusen-gachi_, and _Kiken-gachi_ states), see [IJF Compliance Audit](./ijf-compliance.md).

### Regulation Time Evaluation

1. **Instant Win**:
   - Scored 1 `Ippon` (direct throw, 20s pin, or submission).
   - Scored 2 `Waza-ari` (_Waza-ari-awasete-ippon_).
   - Opponent receives 3 `Shido` (_Hansoku-make_ disqualification).
2. **Expiration of Regulation Time (`timer === 0`)**:
   - Judoka with more `Waza-ari` wins.
   - If `Waza-ari` are tied (e.g., 0–0 or 1–1), judoka with more `Yuko` wins.
   - If both `Waza-ari` and `Yuko` are equal, the match enters **Golden Score**. 1st and 2nd `Shido` do not break regulation ties.

### Golden Score Evaluation

- The first judoka to score **any technical score** (1 `Yuko`, 1 `Waza-ari`, or 1 `Ippon`) or whose opponent receives a 3rd `Shido` immediately wins (_Sore-made_). An immobilization hold reaching 5 seconds awards `Yuko` and ends the contest immediately.

---

## 6. Tournament Progression, Category Operations & Ranking

### 6.1 Category Creation, Editing & Atomic Judoka Transfer

- **Creation (`createCategoryCommand`)**: Generates matches deterministically via `generateCategory` (`src/lib/server/categories/`). Minimum judoka counts are shared from `src/lib/types/category-rules.ts` across UI and server (`pool >= 2`, `double_pool >= 4`, `brackets >= 6`).
- **Editing (`editCategoryCommand`)**: Runs inside a Firestore transaction (`src/lib/server/categories/operations.ts`). If no non-bye match has been completed, the entire category grid is regenerated. Once any match has a winner, structural changes (modifying `athletes` or `type`) are rejected, and only metadata (`name`, `duration`, `tournament`) can be updated.
- **Judoka Transfer (`moveJudokaCommand`)**: Moves a judoka atomically between two **not-started** categories in a single Firestore transaction (`src/lib/server/judoka.ts`), regenerating both categories' grids.

### 6.2 Category Naming & Automatic Sorting (`sortCategories`)

Category lists and print views automatically sort categories server-side using `src/lib/server/categories/sort.ts` by parsing tokens from each category's `name`:

1. **Age group**: Regex `/U\d{1,2}/` (sorted numerically ascending, e.g., `U11` → `U13` → `U15`; unmatched names sort last).
2. **Gender**: Regex `/F|M/` (`F` before `M`, unmatched last).
3. **Weight class**: Regex `/(?<sign>\+|-)\d{1,3}/` (sorted ascending by magnitude, with `+X` ordered immediately after `-X`, e.g., `-50` → `-55` → `+55`).

### 6.3 Berger Round-Robin Rotation (`createMatchesPool`)

For single pools and double-pool subgroups, the match pairing generator applies the Berger round-robin algorithm:

- If athlete count $N$ is odd, a dummy `undefined` competitor (**Bye**) is appended to make $N$ even.
- Competitors are partitioned into Group A and Group B.
- For each round $r \in [1, N-1]$, Group A rotates clockwise while fixing the first element, pairing every judoka once and filtering out Bye matches.

### 6.4 Current Single-Pool Ranking Implementation (`getRankingPool`)

> **Note**: The algorithm below describes the **current code implementation**, which diverges from IJF SOR (August 2026) Section 2.5.5.1 (`100 / 10 / 1`, all scores including losses, and Shido tie-breaker) and Section 2.6.1/2.6.2 (single bronze for 3–5 athletes). See [docs/ijf-compliance.md](./ijf-compliance.md) for the exact gap analysis.

Pool standings are currently computed using a four-tier comparator:

1. **Match Points ($\mathcal{M}$)**:
   $$\mathcal{M} = 2 \times \text{Wins}$$
2. **Evaluation Points ($\mathcal{E}$)**:
   Quality points accumulated across winning matches (winner's highest tier only):
   $$
   \mathcal{E}_i = \begin{cases}
   10 & \text{if won by Ippon, 2 Waza-ari, or opponent Hansoku-make} \\
   7 & \text{if won by 1 Waza-ari} \\
   5 & \text{if won by Yuko} \\
   0 & \text{otherwise (no score recorded)}
   \end{cases}
   $$
3. **Head-to-Head Direct Clash**:
   If two judoka share identical $\mathcal{M}$ and $\mathcal{E}$, the winner of their direct match ranks higher.
4. **Circle of Beating Resolution**:
   If three or more competitors are tied in a cycle ($A \to B \to C \to A$) with identical $\mathcal{M}$ and $\mathcal{E}$, the tie is broken by total **Remaining Time in Win** ($\mathcal{T}_{\text{win}}$):
   $$\mathcal{T}_{\text{win}} = \sum_{m \in \text{Victories}} t_{\text{final}} \times (1 \text{ if regulation else } -1)$$
   The judoka with the greatest remaining victory time (fastest victories) ranks higher.

### 6.5 Double-Elimination Bracket Tree (`createBrackets`)

For larger categories:

- Computes bracket capacity $2^{\lceil \log_2 N \rceil}$, places byes in Round 1, and attempts to avoid same-club Round 1 pairings.
- Defeated judoka from championship rounds drop into the Full Repechage (`loser` and `repechage`) paths; Bye matches are skipped automatically during `saveMatch`.
- Culminates in two bronze-medal finals (3rd and 5th places) and one gold-medal final (1st and 2nd places).

### 6.6 Printing & Auto-Print Configuration

Print routes (`/categories/[category_id]/print`, `/categories/print`, `/categories/print/registered`, `/categories/print/summary`) read the public environment variable `PUBLIC_AUTO_PRINT` (`src/env.ts`). Unless set to `'false'`, printable views automatically trigger `window.print()` on load.

---

## 7. Security & Authentication Architecture

- **Session Authentication & Rate Limiting**: Managed via `Better-Auth` cookies verified on every request in `src/hooks.server.ts`, using Google OAuth (`prompt: 'select_account'`, no `offline` refresh tokens) and Firestore-backed `rateLimit` (`storage: 'database'`).
- **Role-Based Access Control & Approval Lifecycle**:
  - Authenticated users must have `emailVerified === true` and an `allowed_accounts` record bound to `user.id` with `status === 'approved'`.
  - New Google sign-ins either activate a `preauthorized` **Operator** record or create a `pending` request (capped at `MAX_PENDING_ACCOUNTS` before creating `users` documents). `rejected` and `revoked` accounts are blocked from creating new sessions and have active Better-Auth sessions revoked immediately.
  - **Operators** (`assertOperator` / `operatorCommand` / `operatorQuery`) access tournament management routes and remote functions; **Administrators** (`assertAdmin` / `adminCommand` / `adminQuery`) additionally access `/admin` to review requests, pre-authorize Operator emails, revoke access, and manage roles with anti-lockout invariants.
- **Public vs Protected Routes** (`src/hooks.server.ts`, matched on exact segment boundaries):
  - **Public**: `/login`, `/access-status`, `/view`, `/api/auth/*`.
  - **Operator-Protected**: `/`, `/settings`, `/categories/*`, `/new`, `/weights`, `/club-ranking`, `/print`, and operator Remote Functions (`401` unauthenticated, `403` unapproved).
  - **Administrator-Protected**: `/admin/*` and account management Remote Functions (`403` for non-administrators, enforced in both `hooks.server.ts` and route/RPC guards).
