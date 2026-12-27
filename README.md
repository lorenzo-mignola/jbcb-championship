# JBCB Championship

<p align="center">
  <img src="static/android-chrome-192x192.png" alt="JBCB Championship Logo" width="128" height="128" />
</p>

<p align="center">
  <strong>Comprehensive digital tournament management and live scoreboard system for judo championships.</strong>
</p>

<p align="center">
  <a href="https://jbcb-championship.vercel.app/">Live Web Application</a>
</p>

---

## 📖 Documentation Quick Links

- 🇮🇹 **[Manuale Utente (Italiano)](./docs/manuale-utente.md)**: Guida operativa completa per ufficiali di gara e giudici di tavolo (configurazione torneo, modifica categorie e spostamento judoka, schermo pubblico `/view`, conduzione incontri, cronometri, immobilizzazioni, scorciatoie da tastiera e report di stampa).
- 🥋 **[Domain Glossary](./GLOSSARY.md)**: Canonical terminology and domain concepts for tournaments, judoka, scoring, and bracket models.
- ⚖️ **[IJF Rules Compliance Audit](./docs/ijf-compliance.md)**: Rule-by-rule compliance matrix against the official **IJF Sport and Organisation Rules (August 2026)**, tracking verified behaviors, known bugs, and open gaps.
- 🏛️ **[System Architecture](./docs/architecture.md)**: Detailed technical specifications, Firestore schemas, Svelte 5 reactive state engine, `/view` mirroring, and tournament algorithms.
- 📋 **[Architecture Decision Records (ADRs)](./docs/adr/0001-core-architecture-and-state-management.md)**: Consolidated architectural design decisions and trade-offs.

---

## ✨ Features

- **Tournament & Category Management**:
  - **Single Pool**: Round-robin format implementing the Berger rotation algorithm.
  - **Double Pool**: Two independent pools with crossover semifinals and a gold medal final.
  - **Brackets (Full Repechage)**: Double-elimination championship tree with full repechage and two bronze medal finals, plus Round 1 club separation.
  - **Category Editing & Judoka Transfer**: Edit metadata/rosters and atomically transfer judoka between not-started categories.
  - **Automatic Category Sorting**: Automatically orders categories by age group (`Uxx`), gender (`F`/`M`), and weight class (`-xx`/`+xx`).
- **Digital Match Scoreboard & Spectator View**:
  - Zero-latency client-side scoring engine with **Screen Wake Lock** and installable **PWA** support.
  - Synchronized public **Spectator Scoreboard** (`/view`) mirrored in real time via `localStorage` for a second monitor or projector on the same device.
  - Scoring engine targeting the **IJF Sport and Organisation Rules (August 2026)** supporting **Ippon**, **Waza-ari**, **Yuko**, and **Shido**.
  - Automatic escalation: 2 Waza-ari award _Waza-ari-awasete-ippon_; 3 Shido award _Hansoku-make_.
  - Groundwork immobilization (_Osae-komi_) timer (5–9s Yuko, 10–19s Waza-ari, 20s Ippon) with **Sonomama** / **Yoshi** and Golden Score 5s victory support.
  - Automatic **Golden Score** (sudden death overtime) when regulation expires tied.
  - CH-fr (Swiss-French) keyboard shortcuts for rapid, distraction-free scorekeeping at the table.
- **Standings & Reporting Suite**:
  - Automated pool standing calculation, bracket progression, and aggregate **Club Rankings**.
  - Print-optimized A4 sheets for category check-in/weigh-in, single/all category brackets, podium summaries, and club medal tables (with optional `PUBLIC_AUTO_PRINT`).

### 🥋 IJF Rules Compliance (August 2026)

The application targets the official **International Judo Federation (IJF) Sport and Organisation Rules (14 August 2026)**:

- **Implemented**: Ippon, Waza-ari, _Waza-ari-awasete-ippon_, Yuko, 1st/2nd/3rd Shido (_Hansoku-make_), Osae-komi thresholds (5s/10s/20s), Golden Score (including 5s hold win), _Mate_ vs _Sonomama_/_Yoshi_, configurable durations (1:00–4:00), and Full Repechage brackets.
- **Known Gaps & Bugs**: Current deviations from the August 2026 ruleset—including Round Robin `100/10/1` & Shido tie-breaking, single-bronze low-number medal allocation (3–5 athletes), _Osae-komi Extra Time_ pinned-leader bug, _Shido_ during active _Osae-komi_, and explicit _Direct/Double Hansoku-make_ / _Fusen-gachi_ / _Kiken-gachi_ outcomes—are documented in detail in [docs/ijf-compliance.md](./docs/ijf-compliance.md).

---

## 🛠️ Technology Stack

- **Framework**: [SvelteKit 3](https://kit.svelte.dev/) with [Svelte 5 Runes](https://svelte.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) & [Skeleton UI v5](https://skeleton.dev/)
- **Icons**: [OOUI collection on Iconify](https://icones.js.org/collection/ooui) (`src/lib/icons/`)
- **Database**: [Google Cloud Firestore](https://firebase.google.com/docs/firestore) via [Firebase Admin SDK](https://firebase.google.com/docs/admin/setup)
- **Authentication**: [Better-Auth](https://www.better-auth.com/) with Google OAuth and Firestore email whitelist
- **State & Immutability**: [Immer](https://immerjs.github.io/immer/) and [Ramda](https://ramdajs.com/)
- **Validation**: [Zod](https://zod.dev/)
- **PWA**: [`@vite-pwa/sveltekit`](https://vite-pwa-org.netlify.app/frameworks/sveltekit.html)

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: `v26.x` (configured in `.nvmrc` / `package.json`)
- **Package Manager**: `pnpm` `v12.x`

### Installation

```bash
# Clone the repository
git clone https://github.com/lorenzo-mignola/jbcb-championship.git
cd jbcb-championship

# Install dependencies
pnpm install
```

### Environment Configuration

Copy the example environment configuration file:

```bash
cp .env.example .env.local
```

Fill in your credentials:

- `FIREBASE_SERVICE_ACCOUNT`: Stringified JSON of your Google Cloud Service Account with Firestore Admin permissions.
- `BETTER_AUTH_SECRET`: Random 32+ character secret for session signing.
- `BETTER_AUTH_URL`: Local URL (e.g. `http://localhost:5173`) or production deployment URL.
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`: OAuth credentials from the Google Cloud Console.
- `PUBLIC_AUTO_PRINT`: Set to `false` to disable automatic `window.print()` dialogs on printable routes (any other value enables auto-print).

> **Required Firestore Setup**:
>
> 1. Create the required Firestore composite index for [`better-auth-firestore`](https://github.com/yultyyev/better-auth-firestore#3-create-required-firestore-index).
> 2. Bootstrap at least one admin document in the `allowed_accounts` Firestore collection with fields `{ email: "you@example.com", enabled: true }`.

### Development Commands

```bash
# Start local development server with HMR
pnpm dev

# Start local dev server injecting secrets via envsec (if configured)
pnpm dev:env

# Type check across Svelte and TypeScript files
pnpm check

# Run ESLint validation
pnpm lint

# Execute Vitest test suite with coverage
pnpm test

# Run tests once without watch mode
pnpm vitest run

# Build production bundle
pnpm build

# Preview production build locally
pnpm preview
```

---

## 🔒 Security & Admin Access

Administrative features (creating/editing categories, moving judoka, scoring matches, and printing) require an authenticated Google account whose email exists in the `allowed_accounts` Firestore collection with `enabled: true`. Unlisted or disabled accounts are automatically redirected to `/error` (or receive `401` on remote function calls) via `src/hooks.server.ts`. Public routes are limited to `/login`, `/error`, `/view`, and `/api/auth/*`.
