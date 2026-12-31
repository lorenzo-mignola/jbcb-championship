# 0003. Role-Based Access Control and User Approval Flow

## Status

Accepted

## Context

The application previously controlled access through a flat Firestore `allowed_accounts` collection containing `{ email, enabled }`, managed manually in Firebase Console. While this blocked unapproved visitors from protected routes, it created operational and security gaps:

1. **No In-App Approval or Role Separation**: Every approved user was treated identically (and mislabeled as `admin` in `src/lib/server/rpc.ts`), with no way to review access requests or delegate user management from the UI.
2. **Disconnected Identity & Uncontrolled Sign-Ups**: Anyone with a Google account could create Better-Auth `users`, `accounts`, and active `sessions` documents (including unnecessary Google `offline` refresh tokens) without rate limiting or a pending-request cap, while `allowed_accounts` remained disconnected from Better-Auth's `users` collection and used unnormalized case-sensitive email queries.
3. **Authorization Edge Cases**: `publicRoutes` in `src/hooks.server.ts` used boundary-free `startsWith` matching, rejected users were redirected to a non-existent `/error` route (triggering a 404 on `+error.svelte`, which accepted arbitrary `title`/`message` query strings), and APIs returned `401` instead of `403` for authenticated-but-unauthorized callers.

## Decision

We adopt a **unified access-control model** in Firestore (`allowed_accounts`) separating **Operator** and **Administrator** roles (defined in [GLOSSARY.md](../../GLOSSARY.md)), paired with a hardened **hybrid request-on-login + pre-authorization** flow and a clean one-off migration:

1. **Single Source of Truth in `allowed_accounts` (Zero Duplicate Data)**:
   - Each document uses the normalized email as its deterministic document ID (`allowed_accounts/{normalizedEmail}`) and stores only access-control state (`email`, `userId`, `status`, `role`, `createdAt`, `updatedAt`, `reviewedBy`, `reviewedAt`).
   - User profile fields (`name`, `image`) are **never** duplicated in `allowed_accounts`; the `/admin` view resolves them on demand from Better-Auth's `users` collection via `userId`.
   - Runtime authentication reads exclusively from Firestore—no `ADMIN_EMAILS` runtime environment variable is introduced in production. Initial **Administrator** bootstrap (and any future out-of-band recovery) is handled via a one-off CLI script (`--admin=<email>`) or Firebase Console.
2. **Five-State Access Lifecycle**:
   - `preauthorized`: Email pre-added by an **Administrator** from `/admin` before first login (`userId: null`, fixed `role: 'operator'`). Cannot be promoted to **Administrator** until the user creates their account; transitions automatically to `approved` upon first Google sign-in.
   - `pending`: User signed in with Google without pre-authorization; restricted to `/access-status` (with state re-check and logout/account-switch) and capped at a documented `MAX_PENDING_ACCOUNTS` limit enforced before Better-Auth creates the `users` document.
   - `approved`: Active **Operator** or **Administrator** with a bound `userId`. Only registered `approved` accounts may be promoted to **Administrator** via `/admin`.
   - `rejected` / `revoked`: Access denied or removed. Records are retained to prevent repeated request spam; transitioning into either state immediately revokes all Better-Auth sessions for that `userId`, and `session.create.before` prevents new sessions from being issued.
3. **Least-Privilege & Anti-Lockout Invariants**:
   - Pre-authorization from `/admin` accepts only an email and always provisions an **Operator**; **Administrator** promotion happens strictly in the UI on an existing registered account.
   - Server-side transactions reject self-revocation, self-demotion, and revoking or demoting the last active **Administrator**.
4. **Auth & Guard Hardening**:
   - Remove `accessType: 'offline'` and `consent` from Google OAuth (retaining `prompt: 'select_account'`), enable Better-Auth database-backed `rateLimit` (`storage: 'database'`), enforce `emailVerified === true`, fix exact segment matching for `publicRoutes`, distinguish `401` vs `403`, replace `/error?...` with `/access-status` using fixed allowlisted reason codes, and enforce defense-in-depth (`assertOperator` / `assertAdmin`) across Remote Functions and `/admin` server loads.

## Considered Options

- **Better-Auth `admin` plugin**: Rejected because its `banned` concept conflates rejected/revoked users with `pending` approval requests, still requires a separate collection for pre-authorization, and exposes `/api/auth/admin/*` HTTP endpoints that bypass `hooks.server.ts` route guards.
- **Better-Auth `user.additionalFields` + separate `preauthorized_emails` collection**: Rejected to avoid splitting access control across two collections and coupling domain authorization state to Better-Auth's internal `users` schema; a single `AccountStore` keeps authorization cohesive and trivially testable in memory.
- **Strict Invite-Only (blocking all unknown logins)**: Rejected because it breaks the club's primary workflow ("user logs in to request access, Administrator approves from UI"). The hardened hybrid model preserves that workflow while mitigating abuse via database rate limiting, a pending queue cap, and immediate session revocation.
- **Runtime `ADMIN_EMAILS` environment variable**: Rejected to prevent dual sources of truth between Vercel environment configuration and Firestore.

## Consequences

- **Positive**: Single source of truth in Firestore with zero duplicated profile fields and zero legacy dual-format shims after the one-off cutover migration.
- **Positive**: Smaller attack surface—no `/api/auth/admin/*` endpoints, no stored Google refresh tokens, no reflected error-page spoofing, and immediate session invalidation on revoke/reject.
- **Positive**: Clean separation between **Operator** (`assertOperator` / `operatorCommand` / `operatorQuery`) and **Administrator** (`assertAdmin` / `adminCommand` / `adminQuery`), aligning code with [GLOSSARY.md](../../GLOSSARY.md).
- **Trade-off**: Authenticated requests perform one lightweight Firestore lookup against `allowed_accounts` in `hooks.server.ts` (matching current behavior and ensuring instant revocation).
- **Trade-off**: Cutover requires a brief planned downtime window to run the one-off migration script against production Firestore and replace legacy `{ email, enabled }` documents.
