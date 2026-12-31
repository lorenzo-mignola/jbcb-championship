# Access Control, Approval Flow & Admin UI — Technical Specification

Implementation specification for evolving JBCB Championship from a manual Firestore `allowed_accounts` whitelist to role-based access control (**Operator** and **Administrator**) with an in-app `/admin` management page and auth/security hardening.

Related references:

- Domain vocabulary: [GLOSSARY.md](../GLOSSARY.md)
- Architectural decision: [ADR 0003](./adr/0003-role-based-access-control-and-approval-flow.md)
- Existing Remote Functions pattern: [ADR 0002](./adr/0002-sveltekit-remote-functions-over-rest-api.md)

---

## 1. Domain Model & Access Lifecycle

### Roles

| Role (`AccountRole`) | Glossary Term     | Capabilities                                                                                              |
| -------------------- | ----------------- | --------------------------------------------------------------------------------------------------------- |
| `'operator'`         | **Operator**      | Full tournament operations: categories, judoka, weigh-in, live scoring, printing, club ranking, settings. |
| `'admin'`            | **Administrator** | All **Operator** capabilities + `/admin` UI and account management remote functions.                      |

### Account States (`AccountStatus`)

| Status            | `userId`         | `role`                                             | Meaning                                                                                     |
| ----------------- | ---------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `'preauthorized'` | `null`           | `'operator'` (UI) / `'admin'` (CLI bootstrap only) | Email pre-approved before first Google login. Transitions to `'approved'` on first sign-in. |
| `'pending'`       | non-null         | `'operator'`                                       | User signed in with Google without pre-authorization; awaiting **Administrator** review.    |
| `'approved'`      | non-null         | `'operator' \| 'admin'`                            | Active account with full access for its role.                                               |
| `'rejected'`      | non-null         | `'operator'`                                       | Pending request denied. Record retained to prevent repeated request spam; sessions revoked. |
| `'revoked'`       | `string \| null` | `'operator'`                                       | Previously approved account disabled (or legacy disabled account); sessions revoked.        |

### Allowed State Transitions & Invariants

| Action                                    | Allowed From              | Result Status     | Result Role                                                              | Side Effects & Invariants                                                                                                                                                                                                       |
| ----------------------------------------- | ------------------------- | ----------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Pre-authorize** (UI)                    | _(no doc exists)_         | `'preauthorized'` | `'operator'` (hardcoded)                                                 | Rejects if any record already exists for normalized email (no duplicates). Never accepts a role parameter from UI.                                                                                                              |
| **Cancel Pre-auth** (UI)                  | `'preauthorized'`         | _(deleted)_       | —                                                                        | Only allowed while `status === 'preauthorized'`.                                                                                                                                                                                |
| **First Google Sign-in** (pre-authorized) | `'preauthorized'`         | `'approved'`      | Preserves existing role (`'operator'`, or `'admin'` if CLI-bootstrapped) | Binds `userId`; bypasses `MAX_PENDING_ACCOUNTS` cap.                                                                                                                                                                            |
| **First Google Sign-in** (unknown email)  | _(no doc exists)_         | `'pending'`       | `'operator'`                                                             | Blocked in `user.create.before` if `pendingCount >= MAX_PENDING_ACCOUNTS`.                                                                                                                                                      |
| **Approve** (UI)                          | `'pending'`, `'rejected'` | `'approved'`      | `'operator'`                                                             | Sets `reviewedBy` (actor `userId`), `reviewedAt`, `updatedAt`.                                                                                                                                                                  |
| **Reject** (UI)                           | `'pending'`               | `'rejected'`      | `'operator'`                                                             | Sets `reviewedBy`, `reviewedAt`, `updatedAt`. **Revokes all Better-Auth sessions** for `userId`.                                                                                                                                |
| **Revoke** (UI)                           | `'approved'`              | `'revoked'`       | `'operator'`                                                             | Transactional check: **rejects self-revoke** (`target.userId === actorUserId`) and **rejects revoking the last active Administrator**. Resets role to `'operator'` and **revokes all Better-Auth sessions** for `userId`.       |
| **Re-enable** (UI)                        | `'revoked'`               | `'approved'`      | `'operator'`                                                             | Least privilege: always restores as `'operator'` (an **Administrator** must explicitly promote again if needed). Requires `userId !== null` (legacy unlinked `revoked` records transition to `'preauthorized'` instead).        |
| **Set Role** (UI)                         | `'approved'`              | `'approved'`      | `'operator' \| 'admin'`                                                  | Valid **only** when `status === 'approved'` and `userId !== null`. Transactional check: **rejects self-demotion** (`target.userId === actorUserId && role !== 'admin'`) and **rejects demoting the last active Administrator**. |

---

## 2. Firestore Data Model (Zero Duplicate Data)

### Collection: `allowed_accounts`

- **Document ID**: `normalizeEmail(email)` (`email.trim().toLowerCase()`), validated to reject `/`, empty strings, and malformed addresses. Using the normalized email as the document ID guarantees uniqueness atomically without race conditions and keeps Firebase Console human-readable for emergency recovery.
- **Document schema** (`src/lib/types/account.type.ts`, replacing `src/lib/types/allowed-user.type.ts`):

```ts
export type AccountRole = 'operator' | 'admin';

export type AccountStatus
  = | 'preauthorized'
    | 'pending'
    | 'approved'
    | 'rejected'
    | 'revoked';

export interface AccessAccount {
  createdAt: string; // ISO-8601 UTC
  email: string; // normalized lowercase
  reviewedAt: string | null;
  reviewedBy: string | null; // reviewing Administrator's Better-Auth userId, or 'cli-migration'
  role: AccountRole;
  status: AccountStatus;
  updatedAt: string; // ISO-8601 UTC
  userId: string | null; // Better-Auth user.id (null while preauthorized)
}

// Enriched view model returned to /admin (joined on demand from Better-Auth `users` collection)
export interface EnrichedAccessAccount extends AccessAccount {
  image: string | null;
  name: string | null;
  reviewedByLabel: string | null; // resolved name/email of reviewer for display
}
```

### Zero Duplicate Profile Data

- `allowed_accounts` stores **only** access-control attributes. `name` and `image` remain owned exclusively by Better-Auth's `users` collection.
- When loading `/admin`, the server fetches `allowed_accounts` and batch-reads referenced Better-Auth `users` documents (`db.getAll(...refs)` for unique non-null `userId` and `reviewedBy` values) to enrich `name`, `image`, and `reviewedByLabel`.
- Runtime authorization lookup:
  - Primary lookup by `userId` (`findByUserId(user.id)`).
  - Binding integrity: if a record is looked up by normalized email during first-login linking, `userId` is bound atomically and subsequent requests resolve directly by `userId`.

---

## 3. Better-Auth & Security Hardening

### 3.1 `src/lib/server/auth.ts`

1. **Explicit Secret & Google OAuth Minimization**:
   - Pass `secret: BETTER_AUTH_SECRET` explicitly (throw on startup in production if empty).
   - Remove `accessType: 'offline'` and `'consent'` from the Google provider; keep `prompt: 'select_account'` so table judges sharing a device can easily switch accounts without storing Google refresh tokens.
2. **Database-Backed Rate Limiting**:
   - Enable Better-Auth rate limiting backed by Firestore (natively supported by `better-auth-firestore@1.3.6` via `incrementOne`):
     ```ts
     const rateLimit = {
       enabled: true,
       storage: 'database',
     } as const;
     ```
3. **Hardcoded Pending Queue Cap (`src/lib/server/accounts.ts`)**:
   - Define the pending queue cap with an explicit `shortcut:` comment:
     ```ts
     // shortcut: hardcoded cap of 50 simultaneous pending access requests
     // using a non-transactional count check; upgrade to a Firestore setting
     // or atomic counter if multi-club onboarding scales beyond one tournament.
     export const MAX_PENDING_ACCOUNTS = 50;
     ```
4. **Better-Auth `databaseHooks`**:
   - **`user.create.before`**:
     - Normalize `user.email`. Reject if empty or invalid (`/`).
     - Look up `allowed_accounts/{normalizedEmail}`:
       - If existing record has `status === 'preauthorized'`: allow user creation (bypasses `MAX_PENDING_ACCOUNTS`).
       - If existing record has `status === 'rejected' || status === 'revoked'`: throw `APIError('FORBIDDEN', { code: 'ACCESS_DENIED', message: 'Access denied' })`.
       - If no record exists: check `store.countByStatus('pending') < MAX_PENDING_ACCOUNTS`. If full, throw `APIError('TOO_MANY_REQUESTS', { code: 'PENDING_QUEUE_FULL', message: 'Pending approval queue is full' })` so **zero** `users`, `accounts`, or `sessions` documents are written.
   - **`user.create.after`**:
     - Inside a Firestore transaction on `allowed_accounts/{normalizedEmail}`:
       - If `status === 'preauthorized'`: update to `status: 'approved'`, `userId: user.id`, `updatedAt: now` (preserving `role`).
       - If no document exists: create `{ email: normalizedEmail, userId: user.id, status: 'pending', role: 'operator', createdAt: now, updatedAt: now, reviewedBy: null, reviewedAt: null }`.
   - **`session.create.before`**:
     - Look up the access record by `session.userId` (falling back to normalized email if needed).
     - If `status === 'rejected'` or `status === 'revoked'`: throw `APIError('FORBIDDEN', { code: 'ACCESS_DENIED', message: 'Access denied' })` so **no session document** is created in Firestore.
     - If `status === 'pending'`: allow session creation (restricted strictly to `/access-status` and sign-out by `hooks.server.ts`).
5. **Immediate Session Revocation**:
   - Abstract session deletion behind a `SessionRevoker` interface (`revokeAllForUser(userId: string): Promise<void>`) backed by `(await auth.$context).internalAdapter.deleteUserSessions(userId)` in production and a spy/no-op in unit tests.
   - Call `revokeAllForUser(userId)` whenever an account transitions to `'rejected'` or `'revoked'`.

### 3.2 `src/lib/auth/sign-in.ts`

- Update `errorCallbackURL` from `'/error'` to `'/access-status?code=auth_error'` (mapping Better-Auth OAuth error query params to fixed allowlisted codes in `/access-status`).

---

## 4. Routing, Hooks & Authorization Guards

### 4.1 `src/app.d.ts`

Replace `isAllowed?: boolean` with typed access state:

```ts
import type { Session, User } from 'better-auth';

import type { AccessAccount } from '#types/account.type';

declare global {
  namespace App {
    interface Locals {
      account?: AccessAccount | null;
      session?: Session;
      user?: User;
    }
  }
}
```

### 4.2 `src/hooks.server.ts`

1. **Exact Segment Boundary Matching** (fixes prefix bypass bug):

   ```ts
   const publicRoutes = [
     '/login',
     '/view',
     '/access-status',
     '/api/auth'
   ] as const;

   function matchesRoute(pathname: string, route: string): boolean {
     return pathname === route || pathname.startsWith(`${route}/`);
   }
   ```

   _(Note: `/error` is removed from `publicRoutes`.)_

2. **Account Resolution & `emailVerified` Check**:
   - After `auth.api.getSession()`, if `event.locals.user` exists:
     - Fetch `event.locals.account = await getAccountForUser(event.locals.user.id)` (fail-closed to `null` on error).
   - Define helpers:
     - `isApprovedOperator`: `Boolean(user && user.emailVerified === true && account?.status === 'approved')`
     - `isAdministrator`: `Boolean(isApprovedOperator && account?.role === 'admin')`

3. **Request Enforcement Matrix**:

| Request Type                                                                                        | Unauthenticated (`!user`)                 | Authenticated, not approved (`!isApprovedOperator`) | Approved **Operator** (`role === 'operator'`) | Approved **Administrator** (`role === 'admin'`) |
| --------------------------------------------------------------------------------------------------- | ----------------------------------------- | --------------------------------------------------- | --------------------------------------------- | ----------------------------------------------- |
| `/api/auth/*`                                                                                       | Pass to Better-Auth                       | Pass to Better-Auth                                 | Pass to Better-Auth                           | Pass to Better-Auth                             |
| `/view`                                                                                             | Allow                                     | Allow                                               | Allow                                         | Allow                                           |
| `/login`                                                                                            | Allow                                     | Redirect `303 /access-status`                       | Redirect `303 /`                              | Redirect `303 /`                                |
| `/access-status`                                                                                    | Allow (enum code only; else `303 /login`) | Allow (shows pending status)                        | Redirect `303 /`                              | Redirect `303 /`                                |
| `/api/*` (non-auth) & `event.isRemoteRequest`                                                       | `401 Unauthorized`                        | `403 Forbidden`                                     | Allow (RPC guard checks role)                 | Allow                                           |
| `/admin` & `/admin/*`                                                                               | Redirect `303 /login`                     | Redirect `303 /access-status`                       | `403 Forbidden` (error page)                  | Allow                                           |
| All other routes (`/`, `/categories/*`, `/new`, `/weights`, `/print`, `/club-ranking`, `/settings`) | Redirect `303 /login`                     | Redirect `303 /access-status`                       | Allow                                         | Allow                                           |

### 4.3 `src/lib/server/rpc.ts` (Disambiguating Operator vs Administrator)

Rename existing guards to match [GLOSSARY.md](../GLOSSARY.md) and add strict `401` vs `403` + Administrator guards:

- **`assertOperator()`**:
  - `!locals.user` → `error(401, 'Unauthorized')`
  - `!locals.user.emailVerified || locals.account?.status !== 'approved'` → `error(403, 'Forbidden')`
  - Returns `{ account, user }` (narrowed non-null types).
- **`assertAdmin()`**:
  - Calls `assertOperator()`.
  - `account.role !== 'admin'` → `error(403, 'Forbidden')`
  - Returns `{ account, user }` with `account.role === 'admin'`.
- **`operatorCommand` / `operatorQuery`**: wraps SvelteKit `command`/`query` with `assertOperator()` + `withRemoteErrorHandling` (replaces `adminCommand`/`adminQuery` in `categories.remote.ts`, `judoka.remote.ts`, `matches.remote.ts`).
- **`adminCommand` / `adminQuery`**: wraps SvelteKit `command`/`query` with `assertAdmin()` + `withRemoteErrorHandling` (used by `src/lib/remote/accounts.remote.ts`).
- **Defense-in-depth on `/admin`**: `src/routes/admin/+page.server.ts` explicitly calls `assertAdmin()` in its `load` function in addition to `hooks.server.ts`.

### 4.4 `+error.svelte` Hardening & Dedicated `/access-status` Route

- **`src/routes/+error.svelte`**: Remove `queryTitle` and `queryMessage` parsing from `page.url.searchParams`. Render only SvelteKit's `page.status` and `page.error?.message` (with a localized 403 heading, e.g., `"Accesso negato"`).
- **`src/routes/access-status/+page.server.ts` & `+page.svelte`**:
  - If `isApprovedOperator` → `redirect(303, '/')`.
  - If `user && account?.status === 'pending'` → render pending screen:
    - Shows authenticated email (`user.email`), message `"La tua richiesta di accesso è in attesa di approvazione da parte di un amministratore."`.
    - Button **"🔄 Ricontrolla stato"** (`invalidateAll()` / reload — enters `/` immediately once approved).
    - Button **"Esci / Cambia account Google"** (`signOut()` → navigate to `/login`).
  - If `!user`: inspect `?code=` (or Better-Auth `?error=`) against a **strict static allowlist** (never echoing raw query text!):
    - `access_denied` / `ACCESS_DENIED`: `"Il tuo account non è autorizzato ad accedere all'applicazione."`
    - `queue_full` / `PENDING_QUEUE_FULL`: `"Al momento non è possibile registrare nuove richieste di accesso. Contatta un amministratore."`
    - `auth_error` / fallback when `error` param present: `"Si è verificato un errore durante l'accesso. Riprova."`
    - Otherwise (no user and no known code): `redirect(303, '/login')`.
    - Action button: **"Torna al login"** (`/login`).

---

## 5. Store, Service Layer & Remote Functions

### 5.1 Repository Interfaces (`src/lib/server/db/store.ts`)

```ts
export interface AccountTransaction {
  countActiveAdmins: () => Promise<number>;
  delete: (normalizedEmail: string) => void;
  getByEmail: (normalizedEmail: string) => Promise<AccessAccount | undefined>;
  set: (normalizedEmail: string, data: AccessAccount) => void;
  update: (normalizedEmail: string, patch: Partial<AccessAccount>) => void;
}

export interface AccountStore {
  countByStatus: (status: AccountStatus) => Promise<number>;
  findByEmail: (normalizedEmail: string) => Promise<AccessAccount | undefined>;
  findByUserId: (userId: string) => Promise<AccessAccount | undefined>;
  listAll: () => Promise<AccessAccount[]>;
  runTransaction: <T>(fn: (tx: AccountTransaction) => Promise<T>) => Promise<T>;
}

export interface AuthUserProfile {
  email: string;
  id: string;
  image: string | null;
  name: string | null;
}

export interface AuthUserLookup {
  findByIds: (userIds: string[]) => Promise<Map<string, AuthUserProfile>>;
}

export interface SessionRevoker {
  revokeAllForUser: (userId: string) => Promise<void>;
}
```

Implementations:

- `firestore-store.ts`: `firestoreAccountStore`, `firestoreAuthUserLookup` (using `db.getAll()` on Better-Auth `users` collection), `betterAuthSessionRevoker`.
- `in-memory-store.ts`: `createInMemoryAccountStore`, `createInMemoryAuthUserLookup`, `createInMemorySessionRevoker` for fast, deterministic unit tests.

### 5.2 Account Domain Operations (`src/lib/server/accounts.ts`)

Pure testable functions accepting injectable `{ store, userLookup, sessionRevoker }`:

- `normalizeEmail(email: string): string` — trims, lowercases, validates format & forbids `/`.
- `getAccountForUser(userId: string)` — returns `AccessAccount | null`.
- `countPendingAccounts()` — returns count of `status === 'pending'` (for the Administrator `AppBar` badge).
- `listEnrichedAccounts()` — fetches all `allowed_accounts`, batch-joins `users` profiles by `userId` and `reviewedBy`, returns sorted list (`pending` first by `createdAt` desc, then `approved`, `preauthorized`, `revoked`, `rejected`).
- `preauthorizeEmail(email, actorUserId)` — validates email, runs transaction asserting no doc exists, writes `{ status: 'preauthorized', role: 'operator', userId: null, ... }`.
- `cancelPreauthorization(email)` — runs transaction asserting `status === 'preauthorized'`, deletes doc.
- `approveAccount(email, actorUserId)` — runs transaction asserting `status === 'pending' || status === 'rejected'`, updates to `status: 'approved'`, `role: 'operator'`.
- `rejectAccount(email, actorUserId)` — runs transaction asserting `status === 'pending'`, updates to `status: 'rejected'`, then calls `sessionRevoker.revokeAllForUser(userId)`.
- `revokeAccount(email, actorUserId)` — runs transaction asserting `status === 'approved'`, `target.userId !== actorUserId`, and if `target.role === 'admin'` then `countActiveAdmins() > 1`; updates to `status: 'revoked'`, `role: 'operator'`; then calls `sessionRevoker.revokeAllForUser(userId)`.
- `reenableAccount(email, actorUserId)` — runs transaction asserting `status === 'revoked'`; if `userId !== null` updates to `status: 'approved'`, `role: 'operator'`, else updates to `status: 'preauthorized'`, `role: 'operator'`.
- `setAccountRole(email, role, actorUserId)` — runs transaction asserting `status === 'approved'` and `userId !== null`, `!(target.userId === actorUserId && role !== 'admin')`, and if demoting from `'admin'` to `'operator'` then `countActiveAdmins() > 1`; updates `role`.

### 5.3 Remote Functions (`src/lib/remote/accounts.remote.ts`)

All wrapped with `adminCommand` (every call verifies `assertAdmin()` and maps `NotFoundError` → `404`, `InvalidOperationError` → `400`):

- `approveAccountCommand` (`{ email }`)
- `rejectAccountCommand` (`{ email }`)
- `revokeAccountCommand` (`{ email }`)
- `reenableAccountCommand` (`{ email }`)
- `setAccountRoleCommand` (`{ email, role: z.enum(['operator', 'admin']) }`)
- `preauthorizeEmailCommand` (`{ email }`) — **no `role` field**
- `cancelPreauthorizationCommand` (`{ email }`)

---

## 6. UI & Navigation Specification

### 6.1 Navigation (`+layout.server.ts` & `+layout.svelte`)

- **`src/routes/+layout.server.ts`**:
  - Return `{ session, user }` when authenticated.
  - When `locals.account?.status === 'approved' && locals.account.role === 'admin'`, also return `isAdmin: true` and `pendingAccountsCount: await countPendingAccounts()`.
  - For non-admins, return `isAdmin: false` and `pendingAccountsCount: 0` (never query or leak pending count to Operators or unauthenticated users).
- **`src/routes/+layout.svelte`**:
  - Render an `/admin` icon button inside `<AppBar.Trail>` **only** when `data.isAdmin` is `true`, using an OOUI icon in `src/lib/icons/` (per `AGENTS.md` icon conventions, e.g., `user-group.svelte` from Iconify OOUI).
  - Overlay a compact badge showing `data.pendingAccountsCount` when `> 0` with accessible `aria-label` (e.g., `"Gestione utenti (N richieste in attesa)"`).

### 6.2 Admin Page (`src/routes/admin/+page.server.ts` & `+page.svelte`)

Uses Skeleton UI v5 + Tailwind CSS v4 (consistent with `src/routes/settings/+page.svelte` and `src/routes/weights/+page.svelte`) and calls `invalidateAll()` after each remote command + toast feedback via `toaster`:

1. **Sezione 1 — Richieste in attesa (`pending`)**:
   - Hidden or displays compact empty state ("Nessuna richiesta in attesa") when empty; highlighted at top when non-empty.
   - Each row displays user avatar/fallback + `name` (from `users`), `email`, request timestamp (`createdAt`), and primary buttons **Approva** (approves as **Operator**) and **Rifiuta** (confirmation dialog noting sessions will be revoked).
2. **Sezione 2 — Pre-autorizza email (`preauthorized`)**:
   - Single-input form (`type="email"`, placeholder `"nome@esempio.com"`) + button **Pre-autorizza come Operator** with helper note explaining that newly registered accounts always start as **Operator** and can be promoted to **Administrator** once registered.
   - List of currently unused `preauthorized` emails with creation date and **Annulla** button.
3. **Sezione 3 — Account gestiti (`approved`, `revoked`, `rejected`)**:
   - Shows avatar/fallback, `name`, `email`, status badge, current role badge (`Operator` / `Administrator`), and minimal audit subtitle (`reviewedAt` + `reviewedByLabel`).
   - Controls per row:
     - On `approved` accounts: role toggle/select (`Operator` ↔ `Administrator`, disabled with explanatory tooltip on own row or when the user is the sole active **Administrator**; confirmation dialog when promoting/demoting) + **Revoca** button (disabled on self / sole active **Administrator**; confirmation dialog).
     - On `revoked` accounts: **Riabilita** button (restores as **Operator**).
     - On `rejected` accounts: **Approva** button (allows recovering from accidental rejection).

---

## 7. Migration Script & Cutover Plan

### Script: `scripts/migrate-allowed-accounts.ts`

One-off, idempotent Node/TS CLI script executed locally with Firebase Admin SDK credentials during a planned downtime window. Supports `--dry-run` (default) and `--apply`, plus required `--admin=<email>` (repeatable).

**Execution steps**:

1. Validate `--admin` email(s) via `normalizeEmail`.
2. Load all documents from Firestore `allowed_accounts` and Better-Auth's `users` collection.
3. Detect duplicate legacy `allowed_accounts` documents resolving to the same normalized email (abort before writing if conflicting `enabled` values exist, reporting exact doc IDs).
4. Build the target document set (keyed by `normalizedEmail`):
   - For each legacy `allowed_accounts` doc:
     - Match Better-Auth `users` doc by normalized email (if present, capture `userId`).
     - If `userId` exists and `enabled === true` → `status: 'approved'`, `role: 'operator'`, `userId`.
     - If `userId` exists and `enabled === false` → `status: 'revoked'`, `role: 'operator'`, `userId`.
     - If `userId` is absent and `enabled === true` → `status: 'preauthorized'`, `role: 'operator'`, `userId: null`.
     - If `userId` is absent and `enabled === false` → `status: 'revoked'`, `role: 'operator'`, `userId: null`.
   - For each `--admin` email:
     - Set `role: 'admin'` and `status: userId ? 'approved' : 'preauthorized'` (creating the entry if not already in `allowed_accounts`).
   - Stamp `createdAt`, `updatedAt`, `reviewedBy: 'cli-migration'`, `reviewedAt: now`.
5. Print a full summary diff table (docs to write, legacy random-ID docs to delete, admin promotions, matched/unmatched `userId`s).
6. When `--apply` is passed:
   - Write all target documents to `allowed_accounts/{normalizedEmail}` (clean schema, no `enabled` field).
   - Delete every legacy document whose doc ID differs from `normalizedEmail` (leaving zero duplicates or legacy fields).

### Cutover Runbook (Planned Downtime)

1. Put maintenance/downtime window in place (no active tournament).
2. Run dry-run: `pnpm dlx tsx scripts/migrate-allowed-accounts.ts --admin=<your-email>` (or `node` with TS strip-types on Node 26) and verify output.
3. Deploy the new application version to Vercel.
4. Run apply: `... --admin=<your-email> --apply`.
5. Verify in Firebase Console:
   - `allowed_accounts` contains only normalized-email doc IDs with the new schema (no `enabled` field).
   - **Firestore Security Rules** explicitly deny direct client access (`allow read, write: if false;`).
   - _(Optional hygiene)_ Clear stale `refreshToken` fields from existing Better-Auth `accounts` documents left over from the previous `accessType: 'offline'` setting.
6. Sign in with the bootstrapped **Administrator** account and verify `/admin` loads, shows migrated Operators, and enforces all actions.

---

## 8. File Impact Map & Verification Criteria

### Files to Create / Modify During Implementation

- **Types**: Replace `src/lib/types/allowed-user.type.ts` with `src/lib/types/account.type.ts`; update `src/app.d.ts`.
- **Database & Auth**: Update `src/lib/server/db/firebase.ts`, `store.ts`, `firestore-store.ts`, `in-memory-store.ts`, `src/lib/server/auth.ts`, `src/lib/server/accounts.ts`, `src/lib/server/rpc.ts`, `src/hooks.server.ts`.
- **Remote Functions**: Update `categories.remote.ts`, `judoka.remote.ts`, `matches.remote.ts` (`adminCommand`/`adminQuery` → `operatorCommand`/`operatorQuery`); add `src/lib/remote/accounts.remote.ts`.
- **Routes & UI**:
  - Update `src/lib/auth/sign-in.ts`, `src/routes/+error.svelte`, `src/routes/+layout.server.ts`, `src/routes/+layout.svelte`.
  - Add OOUI icon in `src/lib/icons/` for `/admin`.
  - Add `src/routes/access-status/+page.server.ts` and `+page.svelte`.
  - Add `src/routes/admin/+page.server.ts` and `+page.svelte`.
- **Migration & Docs**: Add `scripts/migrate-allowed-accounts.ts`; update `docs/architecture.md` (Section 3 & Section 7) and `docs/manuale-utente.md`.

### Required Automated Verification

1. **Unit tests (`src/lib/server/accounts.test.ts`)**:
   - All valid and invalid transitions across the 5 states.
   - Email normalization and duplicate-preauthorization rejection.
   - Pre-authorization always creates `role: 'operator'` and cannot be promoted while `preauthorized`.
   - Self-revoke, self-demotion, and last-active-admin protection (both revoke and demote).
   - `SessionRevoker.revokeAllForUser` called on `rejectAccount` and `revokeAccount`.
   - `MAX_PENDING_ACCOUNTS` cap enforcement (and bypass for `preauthorized` emails).
2. **RPC & Hook tests (`src/lib/server/rpc.test.ts`, `src/hooks.server.test.ts`)**:
   - `401` vs `403` distinction for unauthenticated vs pending/rejected/revoked vs Operator calling Admin endpoints.
   - `emailVerified === false` rejected.
   - Exact segment matching on `publicRoutes` (e.g., `/view-admin` is protected, `/view` is public).
   - `/admin` blocked for Operators (`403`) and allowed for Administrators.
3. **Migration tests (`scripts/migrate-allowed-accounts.test.ts`)**:
   - Dry-run vs apply, `userId` matching, duplicate legacy email conflict detection, `--admin` promotion, deletion of legacy random-ID docs, idempotency on re-run.
4. **UI tests**:
   - `/access-status` renders pending vs allowlisted error codes and ignores arbitrary query strings.
   - `+error.svelte` ignores arbitrary `title`/`message` query params.
   - `/admin` disables self-revoke/self-demotion/last-admin controls and omits role picker on pre-authorization form.
5. **Repo quality gates**: `pnpm check`, `pnpm lint`, `pnpm test`, `pnpm build`.
