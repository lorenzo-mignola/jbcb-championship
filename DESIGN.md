---
name: JBCB Championship
description: Swiss-utilitarian judo tournament operations and live tatami scoreboard built on Skeleton v5 and Tailwind CSS v4.
colors:
  burgundy-anchor: "oklch(41.46% 0.09 15.85deg)"
  burgundy-hover-light: "oklch(36% 0.082 15.85deg)"
  burgundy-dark: "oklch(51% 0.11 15.85deg)"
  burgundy-hover-dark: "oklch(48% 0.095 15.85deg)"
  burgundy-ink-dark: "oklch(68% 0.09 15.85deg)"
  burgundy-tint-light: "oklch(96% 0.014 15.85deg)"
  burgundy-tint-dark: "oklch(17% 0.035 15.85deg)"
  card-light: "oklch(100% 0 0)"
  canvas-light: "oklch(98.5% 0 0)"
  subtle-light: "oklch(95.5% 0 0)"
  hairline-light: "oklch(90.5% 0 0)"
  border-control-light: "oklch(83.5% 0 0)"
  muted-ink-dark: "oklch(68% 0 0)"
  muted-ink-light: "oklch(45% 0 0)"
  border-control-dark: "oklch(35.5% 0 0)"
  hairline-dark: "oklch(26.8% 0 0)"
  card-dark: "oklch(22.2% 0 0)"
  canvas-dark: "oklch(17.8% 0 0)"
  weigh-in-emerald: "oklch(48% 0.125 150deg)"
  penalty-crimson: "oklch(51% 0.19 25deg)"
  shido-amber: "oklch(76% 0.145 76deg)"
  shido-amber-ink: "oklch(24% 0.05 58deg)"
  judoka-white-light: "oklch(99% 0 0)"
  judoka-white-dark: "oklch(95.5% 0 0)"
  judoka-white-ink: "oklch(16% 0 0)"
  judoka-white-active: "oklch(22% 0 0)"
  judoka-blue: "oklch(36% 0.14 260deg)"
  judoka-blue-active: "oklch(96% 0.01 260deg)"
  judoka-blue-active-ink: "oklch(30% 0.12 260deg)"
  medal-gold-bg: "oklch(94% 0.06 84deg)"
  medal-gold-ink: "oklch(34% 0.08 65deg)"
  medal-silver-bg: "oklch(93% 0.005 240deg)"
  medal-silver-ink: "oklch(32% 0.01 240deg)"
  medal-bronze-bg: "oklch(93% 0.038 52deg)"
  medal-bronze-ink: "oklch(36% 0.075 45deg)"
typography:
  page-title:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "2rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  section-heading:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  card-title:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0em"
  appbar-title:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  body:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  metadata:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0em"
  micro:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "0em"
  match-timer:
    fontFamily: "'Azeret Mono', ui-monospace, 'Cascadia Code', Menlo, Consolas, monospace"
    fontSize: "3.5rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "\"tnum\""
  score-digits:
    fontFamily: "'Azeret Mono', ui-monospace, 'Cascadia Code', Menlo, Consolas, monospace"
    fontSize: "2.5rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.25em"
    fontFeature: "\"tnum\""
rounded:
  base: "6px"
  container: "8px"
  pill: "9999px"
spacing:
  unit: "4px"
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.burgundy-anchor}"
    textColor: "{colors.card-light}"
    rounded: "{rounded.base}"
    padding: "0 18px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.burgundy-hover-light}"
  button-primary-dark:
    backgroundColor: "{colors.burgundy-dark}"
    textColor: "{colors.card-light}"
    rounded: "{rounded.base}"
    padding: "0 18px"
    height: "44px"
  button-primary-dark-hover:
    backgroundColor: "{colors.burgundy-hover-dark}"
  button-secondary:
    backgroundColor: "{colors.card-light}"
    textColor: "{colors.canvas-dark}"
    rounded: "{rounded.base}"
    padding: "0 18px"
    height: "44px"
  button-compact:
    rounded: "{rounded.base}"
    padding: "0 14px"
    height: "40px"
  button-prominent:
    rounded: "{rounded.base}"
    padding: "0 24px"
    height: "52px"
  button-play-pause:
    backgroundColor: "{colors.burgundy-anchor}"
    textColor: "{colors.card-light}"
    rounded: "{rounded.container}"
    height: "64px"
  button-destructive-confirm:
    backgroundColor: "{colors.penalty-crimson}"
    textColor: "{colors.card-light}"
    rounded: "{rounded.base}"
    padding: "0 18px"
    height: "44px"
  button-confirm-positive:
    backgroundColor: "{colors.weigh-in-emerald}"
    textColor: "{colors.card-light}"
    rounded: "{rounded.base}"
    padding: "0 18px"
    height: "44px"
  input:
    backgroundColor: "{colors.card-light}"
    textColor: "{colors.canvas-dark}"
    rounded: "{rounded.base}"
    padding: "0 14px"
    height: "44px"
  card:
    backgroundColor: "{colors.card-light}"
    textColor: "{colors.canvas-dark}"
    rounded: "{rounded.container}"
    padding: "24px"
  app-bar:
    backgroundColor: "{colors.card-light}"
    textColor: "{colors.canvas-dark}"
    height: "64px"
    padding: "0 16px"
  judoka-white-card:
    backgroundColor: "{colors.judoka-white-light}"
    textColor: "{colors.judoka-white-ink}"
    rounded: "{rounded.container}"
    padding: "16px"
  judoka-blue-card:
    backgroundColor: "{colors.judoka-blue}"
    textColor: "{colors.card-light}"
    rounded: "{rounded.container}"
    padding: "16px"
  badge-medal-gold:
    backgroundColor: "{colors.medal-gold-bg}"
    textColor: "{colors.medal-gold-ink}"
    rounded: "{rounded.pill}"
    padding: "4px 8px"
  badge-medal-bronze:
    backgroundColor: "{colors.medal-bronze-bg}"
    textColor: "{colors.medal-bronze-ink}"
    rounded: "{rounded.pill}"
    padding: "4px 8px"
  badge-golden-score:
    backgroundColor: "{colors.shido-amber}"
    textColor: "{colors.shido-amber-ink}"
    rounded: "{rounded.pill}"
    padding: "4px 12px"
---

# Design System: JBCB Championship

## Overview

**Creative North Star: "The Tatami Table" (_Il Tavolo di Gara_)**

JBCB Championship is a calm, Swiss-utilitarian sports officiating and **Tournament** management instrument engineered for high-pressure gym floors, ringside laptops, handheld phones at **Weigh-in**, and across-the-hall projection on the **Spectator Scoreboard** (`/view`). Structure, generous alignment, crisp hairline borders, and disciplined typographic contrast do the heavy lifting so **Operator** judges read scores, clocks, and **Category** state at a glance without visual noise.

Color speaks strictly for meaning: a single institutional club burgundy anchors primary actions and brand identity, pure achromatic grays carry every administrative and navigation surface, and functional hues appear exclusively where judo rules or operational feedback require them—unmistakable **White Judoka** and **Blue Judoka** sides, **Weigh-in** verification, **Shido** and **Hansoku-make** cards, **Golden Score**, and medal states. Both **Light mode** and **Dark mode** (`[data-mode=dark]`) are designed to equal contrast and calm under bright gymnasium lights or dim projection halls.

This system explicitly rejects decorative UI emojis, glowing yellow box shadows, pulsing badges (`animate-pulse`), one-sided colored accent bars on rounded rows, decorative SVG background patterns (`hero.svg`), marketing gradients, and heavy drop shadows. Every component stays faithful to **Skeleton v5** (`@skeletonlabs/skeleton`, `@skeletonlabs/skeleton-svelte`) and **Tailwind CSS v4** with minimal, intentional CSS utilities and zero superfluous wrappers.

**Key Characteristics:**

- **Disciplined, Legible, Calm, Authoritative, Minimal**—built for real-time officiating speed, never ornamental flourish.
- **Single-brand restraint**: One burgundy anchor (`oklch(41.46% 0.09 15.85deg)`) paired with pure neutral grays (`C = 0`); `secondary` and `tertiary` theme palettes are retired.
- **Unmistakable judo domain clarity**: Crisp white and royal-blue **Judoka** surfaces, monochrome IJF referee-gesture icons on live scoring controls, geometric CSS **Shido**/**Hansoku-make** cards, and a zero-shift centered **Match Timer**.
- **Desktop & mobile parity**: Every interactive control meets a minimum 44×44px touch floor on mobile while keeping compact operational density on desktop.
- **Offline-first & print-safe**: Native `system-ui` typography, trimmed upright `Azeret Mono` numerals, build-time inlined SVGs, and preserved `@media print` A4 tournament sheets.

---

## Colors

A disciplined monochrome workspace anchored by one institutional burgundy hue (`15.85deg`), with color introduced strictly for primary actions, live **White Judoka** / **Blue Judoka** polarity, and IJF rule or operational feedback—every single token verified 100% sRGB in-gamut and WCAG 2.1 AA/AAA compliant across Light and Dark modes.

### Primary

Institutional club burgundy (`H = 15.85deg`), calibrated for Skeleton v5 native brand tokens (`--color-brand-light` / `--color-brand-dark`).

- **Burgundy Anchor** (`oklch(41.46% 0.09 15.85deg)` / `#75353b`, `--color-primary-500`): Canonical brand anchor, Light-mode solid primary CTA (`--color-brand-light`, 9.08:1 AAA with white text), Light-mode anchor links (`--typo-anchor--color-light`), and Light-mode focus ring.
- **Burgundy Hover Light** (`oklch(36% 0.082 15.85deg)`, `--color-primary-600`): Solid primary CTA hover state in Light mode.
- **Burgundy Dark** (`oklch(51% 0.11 15.85deg)` / `#9b4950`, `--color-primary-400`): Calibrated Dark-mode solid primary CTA (`--color-brand-dark`, 6.09:1 AA+ with white text, preserving rich burgundy chroma against dark charcoal without fading to dusty pink).
- **Burgundy Hover Dark** (`oklch(48% 0.095 15.85deg)`, `--color-brand-hover-dark`): Solid primary CTA hover state in Dark mode.
- **Burgundy Ink Dark** (`oklch(68% 0.09 15.85deg)` / `#ca8185`, `--color-primary-300`): Dark-mode anchor links (`--typo-anchor--color-dark`, 6.28:1 on dark canvas, 5.73:1 on dark cards), Dark-mode outlined primary borders/text, and Dark-mode focus rings.
- **Burgundy Tint Light / Dark** (`oklch(96% 0.014 15.85deg)` `--color-primary-50` / `oklch(17% 0.035 15.85deg)` `--color-primary-950`): Soft tonal backgrounds for Home card icon badges and active `In corso` status pills (paired with `--color-primary-700` in Light and `--color-primary-200` in Dark).

Full 11-step `[data-theme='jbcb']` Primary scale (`H = 15.85deg`):
`50: oklch(96% 0.014 15.85deg)` · `100: oklch(91% 0.032 15.85deg)` · `200: oklch(80% 0.062 15.85deg)` · `300: oklch(68% 0.09 15.85deg)` · `400: oklch(51% 0.11 15.85deg)` · **`500: oklch(41.46% 0.09 15.85deg)`** · `600: oklch(36% 0.082 15.85deg)` · `700: oklch(31% 0.072 15.85deg)` · `800: oklch(26% 0.06 15.85deg)` · `900: oklch(22% 0.048 15.85deg)` · `950: oklch(17% 0.035 15.85deg)`.

### Neutral

Pure achromatic gray scale (`C = 0`) providing crisp contrast with zero hue clash against royal blue **Blue Judoka** cards, amber **Shido** cards, or burgundy CTAs.

- **Card Light** (`oklch(100% 0 0)` / `#ffffff`, `--color-surface-0`): Elevated flat cards, `AppBar`, dialogs, and input interiors in Light mode.
- **Canvas Light** (`oklch(98.5% 0 0)` / `#fafafa`, `--color-surface-50`, `--color-root-bg-light`): Subtle off-white page canvas in Light mode; primary text ink in Dark mode (18.07:1 AAA on dark canvas).
- **Subtle Light** (`oklch(95.5% 0 0)` / `#f0f0f0`, `--color-surface-100`): Table headers, neutral pills, and subordinate surfaces (`NextMatch` card) in Light mode.
- **Hairline Light** (`oklch(90.5% 0 0)` / `#dfdfdf`, `--color-surface-200`): Card borders, `AppBar` bottom rule, and table dividers in Light mode.
- **Border Control Light** (`oklch(83.5% 0 0)` / `#c9c9c9`, `--color-surface-300`): Outlined buttons, form input edges, and **White Judoka** card borders in Light mode.
- **Muted Ink Dark** (`oklch(68% 0 0)` / `#989898`, `--color-surface-400`): Secondary labels, metadata, and helper copy in Dark mode (6.55:1 on dark canvas, 5.98:1 on dark cards).
- **Muted Ink Light** (`oklch(45% 0 0)` / `#555555`, `--color-surface-600`): Secondary labels, metadata, and table headers in Light mode (7.44:1 AAA on light canvas).
- **Border Control Dark** (`oklch(35.5% 0 0)` / `#3c3c3c`, `--color-surface-700`): Outlined buttons, form input edges, and **White Judoka** card borders in Dark mode.
- **Hairline Dark** (`oklch(26.8% 0 0)` / `#262626`, `--color-surface-800`): Card borders, `AppBar` bottom rule, table headers/dividers, and subtle neutral pills in Dark mode.
- **Card Dark** (`oklch(22.2% 0 0)` / `#1b1b1b`, `--color-surface-900`): Flat cards, `AppBar`, dialogs, and input interiors in Dark mode.
- **Canvas Dark** (`oklch(17.8% 0 0)` / `#111111`, `--color-surface-950`, `--color-root-bg-dark`): Deep charcoal page canvas in Dark mode; primary text ink in Light mode.

Full Neutral scale (`C = 0`): `0: 100%` · `50: 98.5%` · `100: 95.5%` · `200: 90.5%` · `300: 83.5%` · `400: 68%` · `500: 55%` · `600: 45%` · `700: 35.5%` · `800: 26.8%` · `900: 22.2%` · `950: 17.8%`.

### Functional & Judo Domain

Used exclusively for operational status feedback and official judo officiating semantics—replacing every legacy hardcoded Tailwind utility (`bg-gray-100`, `bg-blue-900`, `bg-green-700`, `bg-red-600`, `border-yellow-300`, `#7f2f3b`).

- **Weigh-in Emerald** (`oklch(48% 0.125 150deg)` / `#117034`, `--color-success-500`, 6.17:1 with white text; `50: oklch(96.5% 0.02 150deg)`, `300: oklch(73% 0.115 150deg)`, `600: oklch(42% 0.11 150deg)`, `950: oklch(19% 0.04 150deg)`): **Weigh-in** OK confirmation, **Administrator** `Approva` / `Attivo` status, and success `Toast`.
- **Penalty Crimson** (`oklch(51% 0.19 25deg)` / `#ba1d27`, `--color-error-500`, 6.35:1 with white text, clearly distinct from club burgundy; `50: oklch(96.5% 0.012 25deg)`, `100: oklch(91.5% 0.036 25deg)`, `300: oklch(71% 0.14 25deg)`, `600: oklch(45% 0.17 25deg)`, `950: oklch(20% 0.06 25deg)`): **Weigh-in** KO rejection, **Hansoku-make** red penalty card, destructive triggers (`Revoca`, `Rifiuta`, `Elimina`, club delete) and confirmation buttons, and error `Toast`.
- **Shido Amber** (`oklch(76% 0.145 76deg)` / `#e5a330`, `--color-warning-500`, paired with **Shido Amber Ink** `oklch(24% 0.05 58deg)` `--color-warning-950` at 7.59:1 AAA; `50: oklch(97.5% 0.025 84deg)`, `300: oklch(84% 0.125 80deg)`, `600: oklch(66% 0.135 72deg)`): **Shido** yellow penalty card, **Golden Score** pill, solid winner frame border, pending **Administrator** badge, and warning `Toast`.
- **White Judoka**: Crisp near-white surface (`oklch(99% 0 0)` in Light mode; glare-reduced `oklch(95.5% 0 0)` in Dark mode) with near-black ink (`oklch(16% 0 0)`, 18.9:1 / 17.0:1 AAA) and mandatory `2px solid` border (`--color-surface-300` Light / `--color-surface-700` Dark). Active toggle state inverts to charcoal (`oklch(22% 0 0)`) with white ink; active `Toketa` hover lifts to `oklch(32% 0 0)` with white ink (>13:1).
- **Blue Judoka**: Authoritative IJF royal blue (`oklch(36% 0.14 260deg)` / `#043785`) across Light mode, Dark mode, and `/view` with pure white ink (11.13:1 AAA) and `2px solid oklch(30% 0.12 260deg)` framing. Active toggle state inverts to pale ice-blue (`oklch(96% 0.01 260deg)`) with deep blue ink (`oklch(30% 0.12 260deg)`, 12.37:1 AAA); active `Toketa` hover shifts to `oklch(88% 0.035 260deg)` with deep navy ink (`oklch(24% 0.12 260deg)`, >10:1).
- **Medal Tiers (`MedalBadge`)**: OS-independent tonal pills for **Podium** ranks (`1°`, `2°`, `3°`) and final indicators (`Finale Oro`, `Finale Bronzo`):
  - **Gold**: Light bg `oklch(94% 0.06 84deg)`, ink `oklch(34% 0.08 65deg)`, border `oklch(76% 0.13 78deg)` · Dark bg `oklch(31% 0.06 72deg)`, ink `oklch(88% 0.1 82deg)`, border `oklch(54% 0.11 72deg)`.
  - **Silver**: Light bg `oklch(93% 0.005 240deg)`, ink `oklch(32% 0.01 240deg)`, border `oklch(78% 0.01 240deg)` · Dark bg `oklch(29% 0.006 240deg)`, ink `oklch(85% 0.008 240deg)`, border `oklch(46% 0.01 240deg)`.
  - **Bronze**: Light bg `oklch(93% 0.038 52deg)`, ink `oklch(36% 0.075 45deg)`, border `oklch(72% 0.085 50deg)` · Dark bg `oklch(29% 0.045 48deg)`, ink `oklch(83% 0.08 55deg)`, border `oklch(48% 0.08 48deg)`.

### Named Rules

**The Rarity-Equals-Hierarchy Rule.** Omit `--color-secondary-*` and `--color-tertiary-*` completely from `[data-theme='jbcb']`. Solid burgundy appears at most once per decision point (the primary CTA, active status dot, or live `Play` control); navigation cards on Home (`/`), `/print`, `/categories`, and `/login` sit on calm neutral surfaces so real actions stand out immediately. _Audit test:_ No page may display a wall of solid burgundy links or any `secondary`/`tertiary` utility class.

**The Tatami Polarity Rule.** **White Judoka** and **Blue Judoka** cards, **Osae-komi** indicators, and `NextMatch` swatches always remain unmistakably white and royal blue across Light mode, Dark mode, and `/view`, and every **White Judoka** surface carries an explicit `2px solid` border so it never bleeds into a Light canvas. _Audit test:_ Inspect `/view` and live **Match** in Light mode and verify all four edges of `.judoka-white-card` remain sharply bounded.

**The Oklab Mixing Rule.** Declare `<meta name="color-scheme" content="light dark">` in `src/app.html` and pair `color-scheme: light | dark` on `:root` with `light-dark()` tokens and `color-mix(in oklab, ...)` for translucent dividers and hover tints. Never mix in `oklch` with achromatic neutrals (preventing hue-interpolation artifacts) and never wrap OKLCH variables in legacy `rgba(var(--color-*), alpha)`.

---

## Typography

**UI & Structure Font:** Native system UI stack (`system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`) at `--text-scaling: 1.0625` (`17px` base), guaranteeing zero font-download latency and reliable offline PWA legibility in gymnasiums while keeping all text comfortably readable at ringside distance.

**Live Timer & Score Font:** `Azeret Mono` (fallback `ui-monospace, 'Cascadia Code', Menlo, Consolas, monospace`), trimmed to upright weights `600` and `700` (`display=swap`), reserved strictly for live **Match Timer**, **Osae-komi**, and live score digits (`Ippon / Waza-ari / Yuko`) where wide geometric strokes and crisp zero/digit separation matter from across a hall.

### Hierarchy

- **Page Title** (Bold `700`, `1.75rem` / `28px` mobile → `2rem` / `32px` desktop, line-height `1.2`, tracking `-0.02em`, `text-wrap: balance`): Operational screen titles (`/categories`, `/weights`, `/settings`, `/admin`, Category detail).
- **Section Heading** (Semibold `600`, `1.25rem` / `20px`, line-height `1.3`, tracking `-0.01em`): Card section titles and dialog headers.
- **AppBar Title** (Bold `700`, `1.25rem` / `20px` mobile → `1.5rem` / `24px` desktop, scaled via `--text-scaling`, line-height `1.2`, tracking `-0.015em`): Application wordmark `JBCB Championship` alongside the circular crest, with `truncate` protection on narrow phones.
- **Card / Row Title** (Semibold `600`, `text-lg`, line-height `1.35`): Home action cards, `/categories` list rows, and primary list items.
- **Body** (Regular `400`, `1.0625rem` / `17px`, line-height `1.5`, `text-wrap: pretty`): Form descriptions, helper copy, and dialog confirmations.
- **Metadata / Form Label / Table Header** (Medium `500` for labels/headers, Regular `400` for secondary values, `0.9375rem` / `15px`, line-height `1.4`): Form field labels, table headers, breadcrumb links, and secondary subtitles.
- **Badge / Micro** (Semibold `600`, `0.8125rem` / `13px`, line-height `1.25`): Status pills, `MedalBadge`, and **Osae-komi** header label (`text-xs`).
- **Live Match Identity & Scores**: **Judoka** name (`text-xl` mobile → `text-3xl` desktop, Bold `700`, `leading-tight`, single-line ellipsis), **Club** subtitle (`text-sm`, `75%` opacity), three-digit score cluster (`Azeret Mono`, `2rem` mobile → `2.5rem` desktop, Bold `700`, `0.25em` tracking), **Match Timer** (`Azeret Mono`, `text-4xl` mobile → `text-6xl` desktop, Bold `700`, `leading-none`), and **Osae-komi** seconds (`text-2xl`, Bold `700`).
- **Spectator Scoreboard (`/view`) Projection Scale**: Fluid `clamp()` sizing tuned for 16:9 projection—Category title `clamp(1.5rem, 3.2vw, 2.75rem)`, phase `clamp(1.05rem, 2vw, 1.75rem)`, **Judoka** name `clamp(2rem, 5.2vw, 4.75rem)`, **Club** `clamp(0.95rem, 1.8vw, 1.65rem)`, score digits `clamp(2.5rem, 6.4vw, 5.75rem)`, **Match Timer** `clamp(3.5rem, 10.5vw, 7.5rem)`, **Osae-komi** seconds `clamp(2rem, 4.8vw, 3.5rem)`, and `NextMatch` matchup `clamp(1.25rem, 2.25vw, 2rem)`.

### Iconography & App Mark

- **UI Icons (`unplugin-icons` + `@iconify-json/fluent`)**: Build-time inlined SVGs (`compiler: 'svelte'`, tree-shaken, 100% offline-PWA safe) replacing all manual icon wrapper files and every decorative UI emoji (`✨`, `💪`, `⚖️`, `🖨️`, `📋`, `🎊`, `🤝`, `🗑️`, `⏭️`, `🏠`, `🤷‍♂️`). Theme toggle uses Fluent `weather-sunny-24-filled` and `weather-moon-24-filled`. Only `src/lib/icons/google-icon.svelte` remains as a local brand SVG.
- **IJF Referee-Gesture Icons (`@iconify-json/fluent-emoji-high-contrast`)**: Monochrome `fill="currentColor"` vector gestures guaranteeing maximum contrast on both **White Judoka** and **Blue Judoka** cards:
  - **Ippon**: `~icons/fluent-emoji-high-contrast/raised-hand`
  - **Waza-ari**: `~icons/fluent-emoji-high-contrast/palm-down-hand`
  - **Yuko**: `~icons/fluent-emoji-high-contrast/palm-down-hand` rotated `45deg`
  - **Shido**: `~icons/fluent-emoji-high-contrast/index-pointing-up`
  - **Osae-komi**: `~icons/fluent-emoji-high-contrast/raised-back-of-hand` rotated `180deg`
- **App Mark**: The circular bordeaux JBCB crest (alpha-cropped transparent PNG with zero white corners) replaces the `🥋` emoji in `AppBar` (`32–40px`, subtle `ring-1 ring-white/15` in Dark mode), anchors `/login` (`72–80px`), and generates all PWA/favicon icons in `static/`.

### Named Rules

**The Silent Digit Rule.** Apply `font-variant-numeric: tabular-nums` to every numeric column, standing, duration, **Club Ranking** cell, and timer so digits never jitter horizontally; restrict `Azeret Mono` strictly to live clocks and score digits, never body text or UI labels.

**The Italian Table Voice Rule.** Keep all visible UI copy in clear, natural Italian used at Italian judo competition tables (`Assenza / Ritiro`, `Espulsione`, `Pool singola`, `Pool doppia`, `2 KO`, `Controllo peso`, `Finale Oro`, `Finale Bronzo`, `Apri schermata pubblico`) while preserving universal IJF judo referee terms (`Ippon`, `Waza-ari`, `Yuko`, `Shido`, `Osae-komi`, `Toketa`, `Hansoku-make`, `Golden Score`). Never leak internal English glossary labels or obscure Japanese administrative terms (`Fusen-gachi`, `Kiken-gachi`) into user-facing buttons.

---

## Layout

Built on a single `4px` base spacing grid (`--spacing: 0.25rem`) with responsive container padding (`16px` mobile `px-4`, `24px` tablet `sm:px-6`, `32px` desktop `md:px-8`; `16px` to `24px` vertical breathing room) and `viewport-fit=cover` with CSS `env(safe-area-inset-*)` support for mobile PWA standalone screens.

- **Context-Bounded Max Widths**:
  - **Operational Canvas (`1280px` / `max-w-7xl`)**: Home (`/`), `/categories`, Category detail (`/categories/[category_id]`), live **Match**, `/weights`, `/club-ranking`, and `/print`.
  - **Focused Form & Admin Canvas (`1024px` / `max-w-5xl`)**: `/new`, `/edit`, `/settings`, `/admin`, `/login` (centered `max-w-sm` card), and `/access-status`.
  - **Full-Bleed (`max-w-none`)**: **Spectator Scoreboard** (`/view`, `100dvh` zero-scroll flex column) and horizontal-scroll **Brackets** trees.
- **Breakpoints**: Standard Tailwind CSS v4 mobile-first breakpoints (`sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`), with an explicit `520px` label switch collapsing `Golden Score` to `GS` on narrow phones so the centered clock never crowds.
- **Navigation Ergonomics (Zero Sidebar / Zero Bottom Tab Bar)**:
  - Compact `64px` (`h-16`) sticky `AppBar` spans the shell width, aligned internally to `max-w-7xl`, carrying the JBCB crest + wordmark on the left and evenly spaced trailing icon controls (`Avatar`, **Administrator** button + pending badge, `Reload`, `LightSwitch`) on the right.
  - Every secondary route opens with a uniform top-of-page upward link (`← Home`, `← Categorie`, or `← [Category Name]`) on a dedicated row above the page title—eliminating bottom-only back buttons.
  - The active **Tournament** ID renders as a quiet clickable pill in Home and tournament-scoped headers (linking to `/settings`). When no **Tournament** is active, Home displays an inline hint explaining why `Stampa` is disabled.
- **Surface Patterns**:
  - **Home (`/`) & Print (`/print`)**: Natural-height responsive 2×2 card grid (`1` col mobile, `2` cols `md+`; `3` cards on `/print`), replacing legacy `70vh` burgundy blocks. Below the Home grid sits a compact secondary strip pairing `Impostazioni` with a direct `Apri schermata pubblico` shortcut to `/view`.
  - **Categories (`/categories`)**: Clean vertical stack (`8px` gap) of full-bordered clickable `<a>` rows (`56px` min-height, `16px` vertical padding) beneath a `44px` search field, clearly distinguishing three lifecycle states: **in progress** categories show a solid `8px` burgundy dot and `In corso` burgundy-tinted pill, **not yet started** categories show an outlined `8px` neutral ring and outlined `Da iniziare` pill, and **completed** categories recede onto canvas fill with a Fluent `checkmark-24-regular` icon and `Completata` pill.
  - **Live Match**: Engineered to fit comfortably above the fold on `768–900px` laptop viewports—dedicated breadcrumb row above the Category title + phase chip, balanced **White Judoka** and **Blue Judoka** cards, zero-shift 3-column timer strip, ergonomic `PlayPauseButton`, primary `Termina incontro` CTA, and single-row desktop footer (`Squalifiche e ritiri` on the left, `NextMatch` preview + `Prossimi incontri` drawer trigger on the right; stacking cleanly to 2 rows on mobile). On mobile (`<640px`), the 5 IJF scoring buttons plus Edit lock into a symmetrical **3×2 grid** with zero horizontal overflow.
  - **Weigh-in (`/weights`)**: Natural document scrolling with a sticky `44px` search bar and grouped category cards (retiring legacy nested `max-h-[80vh]` scroll traps).
  - **Spectator Scoreboard (`/view`)**: Full-viewport `100dvh` column with `AppBar` hidden—compact header (Category title, phase, `Finale Oro`/`Finale Bronzo` pill, top-right `FullScreen` trigger), two `flex-1` **White Judoka** and **Blue Judoka** bands, zero-shift 3-column timer row, and a compact **right-aligned subordinate `NextMatch` card** visually distinct from the full-width live match bands.
- **Print Preservation**: All theme and layout utilities preserve `@media print` compatibility for A4 tournament sheets (`/categories/print/*`, `/categories/[category_id]/print`) without ink-wasting dark backgrounds.

### Named Rules

**The Anchored Clock Rule.** Both the live **Match** timer strip and the **Spectator Scoreboard** (`/view`) timer row use a symmetric 3-column CSS Grid (`grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr)`) with the **Match Timer** pinned in column 2. **Osae-komi** occupies column 1 (`justify-self: end`) strictly on **2 lines** (label above bold `Azeret Mono` seconds) and **Golden Score** occupies column 3 (`justify-self: start`, abbreviating to `GS` below `520px`). Toggling either indicator never shifts the main clock by even a single pixel.

**The One-Screen Match Rule.** Every primary live **Match** control—both **Judoka** cards, **Match Timer**, `PlayPauseButton`, and `Termina incontro`—must remain accessible without vertical scrolling on a `1440×800` ringside laptop, and operational tables (`/weights`) scroll with the page rather than trapping content inside `max-h-[80vh]` boxes.

**The Standard Token & Integer Scale Rule.** Enforced by `eslint-plugin-better-tailwindcss` in `eslint.config.js`: use only integer Tailwind utilities on the standardized spacing scale (`1`, `2`, `3`, `4`, `6`, `8` — never `.5` decimals or odd steps like `5`/`7`/`9`/`11`), standardize UI icons to `size-4`, `size-5`, and `size-6`, use standard Tailwind typography/border utilities instead of arbitrary `text-[...]`/`tracking-[...]`/`border-[...]` values (except fluid `clamp()` on `/view`), and use `rounded-base` / `rounded-container` instead of CSS-var radius syntax. Keep template class lists minimal by avoiding redundant classes already provided by base/utility styles.

---

## Elevation & Depth

**"Flat with Crisp Hairlines"**—hierarchy is expressed through calm tonal plane separation and sharp `1px` neutral borders rather than ambient glow or soft drop shadows.

- **Level 0 — Page Canvas**: `Canvas Light` (`#fafafa`) in Light mode and `Canvas Dark` (`#111111`) in Dark mode. Zero shadow.
- **Level 1 — Flat Bordered Surfaces**: Cards, `AppBar`, form sections, tables, and **Judoka** cards step cleanly off the canvas (`Card Light` `#ffffff` / `Card Dark` `#1b1b1b`) bounded by a crisp `1px solid` hairline (`Hairline Light` `#dfdfdf` / `Hairline Dark` `#262626`). `AppBar` uses `border-bottom: 1px solid` instead of `shadow-md`. Zero drop shadows on buttons, `AppBar`, or inline cards.
- **Level 2 — Floating Overlays Only**: Modal dialogs, right-hand drawers (`AppDialog`), and `Toast` notifications are the sole surfaces that lift above the plane, combining a `1px` hairline border, subtle `shadow-lg`, and a uniform `rgba(0, 0, 0, 0.5)` (`bg-black/50`) backdrop.

**Shadow Vocabulary:**

- **Overlay Elevation (`shadow-lg`)**: `0 10px 15px -3px rgb(0 0 0 / 0.14), 0 4px 6px -4px rgb(0 0 0 / 0.1)` — strictly for `AppDialog` modals/drawers and `Toast`.
- **Solid Winner Frame Ring**: Non-blurred solid gold ring (`0 0 0 1px var(--color-warning-500)` on live **Match**, `0 0 0 2px var(--color-warning-500)` on `/view`) reinforcing the `4px`/`6px` solid gold border with zero glow blur.
- **Input Focus Reinforcement**: `0 0 0 1px var(--focus-ring)` paired with border-color highlight on active form inputs.

**Motion:** Transitions are brief and strictly functional (`140–200ms ease` on background, border color, and loser opacity). Decorative looping animations (`animate-pulse`, bounce, float) are prohibited. Under `@media (prefers-reduced-motion: reduce)`, all transition and animation durations collapse to `0.01ms`.

### Named Rules

**The Hairline Over Shadow Rule.** Never add drop shadows to buttons, `AppBar`, **Judoka** cards, or inline content cards, and never use blurred colored glow shadows (`shadow-yellow-300/50`) to signal a match winner. Reserve `shadow-lg` strictly for floating overlays (`AppDialog`, `Toast`).

---

## Shapes

Crisp, technical geometry with restrained rounding—tighter and more authoritative than soft consumer bubbles.

- **Control Radius (`--radius-base: 6px` / `0.375rem`)**: All buttons, form inputs, `PointButton` scoring controls, compact **Osae-komi** pills, and Home icon wells.
- **Container Radius (`--radius-container: 8px` / `0.5rem`)**: Content cards, `/categories` rows, `AppDialog` surfaces, **White/Blue Judoka** cards, `PlayPauseButton`, `/view` bands, and `NextMatch` card (tightened from legacy `12px`).
- **Full Pill (`9999px`)**: Avatars, status pills (`In corso`, `Completata`, `Golden Score`), `MedalBadge`, and active category status dots (`8px` diameter).
- **Domain Micro-Geometry**: CSS **Shido** / **Hansoku-make** vertical penalty cards (`0.65em × 0.92em`, `0.14em` corner radius) and mini `NextMatch` White/Blue swatches (`0.7em × 0.7em`, `0.15em` radius).
- **Border Uniformity**: Every container border runs uniformly around all four edges (`1px` standard surfaces, `2px` **White/Blue Judoka** framing, `4px`/`6px` solid gold winner frame). One-sided colored accent bars (`border-left: 3px solid ...`) on rounded cards or rows are prohibited.

---

## Components

Built directly on **Skeleton v5** and native HTML semantics enhanced by clean `@utility` rules in `src/routes/layout.css`—avoiding superfluous `<Button>`, `<Input>`, or `<Table>` wrapper components while unifying genuinely duplicated domain and overlay patterns (`AppDialog`, `MedalBadge`, `ShidoCard`, and upgraded `Card`).

### Buttons

Decoupled from Skeleton v5's default `2×font − 2px` height calculation so every control maintains ergonomic proportions and a `44×44px` mobile touch target without inflating label size.

- **Size Tiers**:
  - **Compact (`sm`)**: `40px` (`min-h-10`) desktop / `44px` (`min-h-11`) on mobile (`<md` / `pointer: coarse`), `15px` Medium text, `0 14px` padding (`40×40px` → `44×44px` icon-only). For `AppBar` icon triggers, `/admin` row actions, duration `+/-`, club delete, point edit, dialog `X`, and `Squalifiche e ritiri`.
  - **Default (`md`, app standard)**: `44px` (`min-h-11`) everywhere, `17px` Medium text, `0 18px` padding (`44×44px` icon-only). For forms, dialogs, **Weigh-in** OK/KO, navigation links, and `Prossimo incontro`.
  - **Prominent (`lg`)**: `52px` (`min-h-13`), `18px` Semibold text, `0 24px` padding. Strictly for main full-width confirmation CTAs (`Crea/Salva categoria`, `Termina incontro`) and desktop `PointButton` controls.
- **Five Canonical Semantic Roles**:
  1. **Primary CTA (`preset-filled-brand`)**: Solid burgundy (`Burgundy Anchor` Light / `Burgundy Dark` Dark), white text; max 1 per decision point (`Prossimo incontro`, `Termina incontro`, `Crea/Salva categoria`, `Aggiungi`, `Pre-autorizza`, `Play`). Hover deepens to `Burgundy Hover Light` / `Burgundy Hover Dark`.
  2. **Secondary / Neutral (`preset-outlined-surface-300-700` or `preset-tonal`)**: `Card` fill with `1px` `Border Control` outline; hover shifts softly via `color-mix(in oklab, var(--fg-primary) 8%, transparent)`. For `Annulla`, `Indietro`, `Sposta`, `Squalifiche e ritiri`, `Prossimi incontri`, `Impostazioni`, and `Promuovi`/`Declassa`.
  3. **Ghost / Icon-Only**: Transparent resting state, tonal hover fill (`8%` foreground tint). For `AppBar`, `Modifica`, `Stampa`, `+/-`, and dialog close `X`.
  4. **Destructive**: Outlined `Penalty Crimson` with crimson text on triggering controls (`Revoca`, `Rifiuta`, `Cancella tutto`, club delete); solid `Penalty Crimson` with white text **only** inside confirmation dialogs (`Cancella dati`, `Revoca accesso`).
  5. **Confirm Positive (`preset-filled-success-500`)**: Solid `Weigh-in Emerald` with white text strictly for **Weigh-in OK** and **Administrator** `Approva`.
- **States & Validity**: Explicit `150ms` background/border hover transitions (replacing Skeleton's `filter: brightness()`). Global `:focus-visible` outline (`2px solid` `Burgundy Anchor` Light / `Burgundy Ink Dark` Dark, `2px` offset); never zero out focus outlines (`button:focus { outline: 0 }`). Disabled buttons render at `opacity: 0.4` with `cursor: not-allowed`. Navigation buttons style `<a>` directly—never nest `<button>` inside `<a>`.

### Inputs & Form Fields

Aligned pixel-for-pixel with default buttons inside search bars and `field-group` rows.

- **Anatomy**: `44px` (`min-h-11`) height, `6px` radius, `0 14px` horizontal padding (`40px` left padding when paired with a leading Fluent icon such as `search-24-regular`), `Card` interior fill, `1px solid` `Border Control` outline, `17px` text, `Muted Ink` placeholder.
- **States**: Focus highlights border to `--focus-ring` with `0 0 0 1px var(--focus-ring)`; validation errors switch border and helper text to `Penalty Crimson` (Light `error-600` / Dark `error-300`); disabled inputs dim to `opacity: 0.5`.

### Navigation (`AppBar` & Breadcrumbs)

Quiet, fixed-height chrome that orients the **Operator** without competing with the content canvas.

- **AppBar**: Sticky `64px` height, `Card` background, `1px` `Hairline` bottom border, zero shadow. Left cluster pairs the `32–40px` transparent JBCB circular crest (with `ring-1 ring-white/15` in Dark mode) with the `truncate`-safe `JBCB Championship` wordmark. Right cluster holds evenly spaced ghost icon triggers (`Avatar`, **Administrator** icon with crimson pending counter, `Reload`, `LightSwitch`). Hidden entirely on `/view`.
- **Breadcrumbs & Tournament Context**: Compact top-of-page back link (`15px` Medium, `Muted Ink` shifting to primary ink on hover, leading Fluent `arrow-left-24-regular` arrow) on a dedicated row paired where relevant with a neutral clickable active-**Tournament** pill linking to `/settings`.

### Cards & List Rows (`Card`, `/categories`)

Calm, uniform neutral containers relying on clean structure rather than saturated fills.

- **Action `Card` (Home `/` & `/print`)**: `8px` radius, `24px` (`p-6`) padding (`min-height: 7.5rem` on desktop), horizontal row with icon and text vertically centered, `Card` fill, `1px solid` `Border Control` outline, `56×56px` burgundy-tinted Fluent icon well with crisp tonal border, Bold `text-lg` → `text-xl` title, and `Muted Ink` `text-base` description. Hover frames cleanly with `1px` `--brand` border + ring and fills the icon well in solid burgundy with white icon; disabled cards sit at `opacity: 0.5` with inline explanation.
- **Category Row (`/categories`)**: Clickable `<a>` flex row (`56px` / `min-h-14` min-height, `16px` padding, `8px` radius, full `1px` `Hairline` border). Categories in progress pair a solid `8px` burgundy status dot with a burgundy-tinted `In corso` pill and trailing chevron (`chevron-right-24-regular`); categories not yet started pair a hollow `8px` neutral ring with an outlined `Da iniziare` pill and trailing chevron; completed categories step back onto canvas fill with `Muted Ink` text, Fluent `checkmark-24-regular`, and a neutral `Completata` pill.

### Badges, Pills & Domain Indicators (`MedalBadge`, `ShidoCard`)

Compact, high-contrast status markers that retire Skeleton's invisible `preset-tonal-surface`.

- **Status Pills (`pill`)**: Unified `@utility pill` base with full pill radius (`9999px`), `4px 12px` padding, and `13px` Semibold text. Compose via `pill-neutral` (`Subtle` fill + `1px` `Hairline` border), `pill-primary` (burgundy tonal fill), `pill-outline` (transparent fill + `1px` `Border Control` outline for `Da iniziare`), or `pill preset-filled-*` for semantic status/role markers on `/admin` and `Golden Score` (`Shido Amber` with `Shido Amber Ink` text).
- **`MedalBadge`**: Built on the shared `pill` base and `@theme` medal tokens (`border-medal-*-border`, `bg-medal-*-bg`, `text-medal-*-fg`) to unify all podium ranks (`1°`, `2°`, `3°`) and final match badges (`Finale Oro`, `Finale Bronzo`) with `tabular-nums`—replacing `🥇🥈🥉🏅` emojis across standings, **Brackets**, **Club Ranking**, live **Match**, and `/view`.
- **`ShidoCard`**: Crisp geometric CSS vertical rectangles (`0.65em × 0.92em`, `0.14em` radius)—`Shido Amber` (`border: 1px solid var(--color-warning-700)`) for **Shido** (`data-testid='shido-yellow'`) and `Penalty Crimson` (`border: 1px solid var(--color-error-700)`) for **Hansoku-make** (`data-testid='shido-red'`).

### Tables

Structured competition data for **Single Pool** / **Double Pool** matrices, **Club Ranking**, and **Administrator** lists.

- **Anatomy**: Full-width collapsed grid inside a `1px`-bordered `8px`-radius card; `Subtle` header fill (`14px` Medium `Muted Ink`, `10px 12px` padding); body rows with `11px 12px` padding and `1px` `Hairline` horizontal dividers (zero trailing bottom border); `tabular-nums` on every numeric cell.

### Dialogs & Drawers (`AppDialog`)

Single thin wrapper over Skeleton v5's headless `Dialog` (`placement?: 'center' | 'right'`) unifying all six overlays (user account, move **Judoka**, reset data, **Administrator** confirmations, `Squalifiche e ritiri`, and `Prossimi incontri` drawer).

- **Anatomy**: `bg-black/50` backdrop, `Card` fill, `1px` `Hairline` border, `shadow-lg`, `8px` radius (centered modal), clear `Dialog.Title`, always-present top-right `X` ghost close button (`36px` desktop / `44px` mobile), `20–24px` interior padding, and right-aligned action footer (`Annulla` secondary left, confirming Primary or solid `Penalty Crimson` destructive button right).

### Signature Component: Live Match Controls

High-frequency officiating workspace engineered for error-free tapping under pressure.

- **White & Blue Judoka Cards**: `8px` radius, `16px` padding, `2px solid` framing, `18%`/`24%` `oklab` horizontal divider separating identity + `ShidoCard` stack + `Azeret Mono` score digits from the scoring controls. Preserves `.judoka-white-card` and `.judoka-blue-card` class hooks.
- **`PointButton` (`Ippon`, `Waza-ari`, `Yuko`, `Shido`, `Osae-komi`/`Toketa`)**: `44px` mobile (3×2 grid with Edit button in slot 6) → `48px` desktop (`flex-wrap` with Edit pushed right), `6px` radius, monochrome `fluent-emoji-high-contrast` IJF gesture icon, styled via the shared `btn-tatami` utility (`1px` `32%` current-color border, `opacity: 0.35` when disabled). Active toggles invert cleanly (`White` → charcoal fill + white ink, hover `oklch(32% 0 0)`; `Blue` → pale ice-blue fill + deep blue ink, hover `oklch(88% 0.035 260deg)` with `oklch(24% 0.12 260deg)` ink).
- **`PlayPauseButton`**: The sole intentionally oversized control (`56px` height mobile / `64px` desktop, `8px` radius, full width). `Play` uses `preset-filled-brand`; `Stop` (`Mate`) switches to high-contrast neutral (`surface-700` + white ink in Light; `surface-300` + `surface-950` ink in Dark).
- **Chip-Free Winner Emphasis**: When a winner is decided, **never** display a `Vincitore` chip. Highlight the winning card with a bold solid gold frame (`border: 4px solid var(--color-warning-500)` + `box-shadow: 0 0 0 1px var(--color-warning-500)`) at full brightness while the losing card recedes (`opacity: 0.38; filter: grayscale(0.35)`). On **Double Hansoku-make**, neither card receives a gold frame.

### Signature Component: Spectator Scoreboard (`/view`)

Distance-legible projection display mirroring live state without operational clutter.

- **Bands & Winner Frame**: Two balanced `flex-1` full-width `.judoka-white-card` (explicit `2px` border) and `.judoka-blue-card` bands with `clamp()` typography. Winner frame scales to `6px solid var(--color-warning-500)` + `box-shadow: 0 0 0 2px var(--color-warning-500)` while the defeated band recedes (`opacity: 0.38; filter: grayscale(0.35)`).
- **Header & Fullscreen Rule**: Category title + phase + exact `Finale Oro` or `Finale Bronzo` pill on the left; discreet `44×44px` neutral ghost `FullScreen` toggle on the top-right. Whenever `:fullscreen` is active, the `FullScreen` button hides completely (`display: none`; exit via `Esc`).
- **Subordinate `NextMatch` Card**: Rendered as a compact, **right-aligned** card (`Subtle` fill, `1px` `Border Control` outline, `8px` radius, `12px 16px` padding) below the timer row—never a full-width bar—pairing a muted `Prossimo incontro` header with distance-legible bold competitor names preceded by crisp mini White (`border: 2px solid var(--color-surface-500)`) and Blue square swatches.

---

## Do's and Don'ts

### Do:

- **Do** keep `oklch(41.46% 0.09 15.85deg)` (`--color-primary-500`) as the canonical Light brand anchor and `oklch(51% 0.11 15.85deg)` (`--color-primary-400`) as `--color-brand-dark` in Dark mode.
- **Do** enforce a minimum `44×44px` touch target on every mobile interactive control and `44px` height on all text inputs so fields and adjacent buttons align pixel-for-pixel.
- **Do** frame `.judoka-white-card` with an explicit `2px solid` border (`--color-judoka-white-border`) on both live **Match** and `/view`, and preserve `.judoka-white-card`, `.judoka-blue-card`, `data-testid='shido-yellow'`, and `data-testid='shido-red'` hooks.
- **Do** lock the **Match Timer** inside the symmetric 3-column grid (`minmax(0, 1fr) auto minmax(0, 1fr)`) with 2-line **Osae-komi** on the left and **Golden Score** (`GS` `<520px`) on the right.
- **Do** show match victory purely through the solid gold winner frame (`4px`+`1px` on Match, `6px`+`2px` on `/view`) paired with loser dimming (`opacity: 0.38; filter: grayscale(0.35)`).
- **Do** use `@iconify-json/fluent` for UI icons, `@iconify-json/fluent-emoji-high-contrast` for the 4 monochrome IJF referee gestures, and natural Italian UI copy (`Finale Oro`, `Finale Bronzo`, `Assenza / Ritiro`, `Espulsione`, `Controllo peso`).
- **Do** hide the `/view` `FullScreen` trigger completely (`display: none`) while `:fullscreen` is active and keep `NextMatch` as a compact right-aligned card with mini White/Blue swatches.
- **Do** verify every color tint uses `color-mix(in oklab, ...)` and every numeric column uses `font-variant-numeric: tabular-nums`.
- **Do** stick strictly to the integer spacing scale (`1 / 2 / 3 / 4 / 6 / 8`), standard UI icon sizes (`size-4 / size-5 / size-6`), standard Tailwind typography/border utilities, and `rounded-base` / `rounded-container`.

### Don't:

- **Don't** reintroduce `--color-secondary-*`, `--color-tertiary-*`, legacy Skeleton v4 tokens (`--body-background-color*`, `--base-font-*`, `--anchor-font-*`), or hardcoded Tailwind colors (`bg-gray-100`, `bg-blue-900`, `bg-green-700`, `bg-red-600`, `border-yellow-300`, `#7f2f3b`).
- **Don't** use decorative UI emojis (`🥋`, `✨`, `💪`, `⚖️`, `🖨️`, `📋`, `🎊`, `🤝`, `🗑️`, `⏭️`, `🏠`, `🤷‍♂️`, `🥇🥈🥉🏅`, `🟨🟥`) in place of Fluent (`fluent`) icons, `MedalBadge`, or `ShidoCard`.
- **Don't** add a `Vincitore` chip, yellow glow shadows (`shadow-yellow-300/50`), `animate-pulse`, drop shadows on inline cards/`AppBar`/buttons, or one-sided colored accent bars on rounded rows.
- **Don't** nest `<button>` inside `<a>`, remove keyboard focus rings (`button:focus { outline: 0 }`), or use `preset-tonal-surface` on Light/Dark canvases where it turns invisible.
- **Don't** display `NextMatch` as a full-width bar on `/view`, label medal finals generically as _Finale medaglia_, or expose `Fusen-gachi` / `Kiken-gachi` in Italian UI buttons.
- **Don't** wrap Skeleton's `btn`, `input`, or `table` primitives in redundant Svelte wrapper components or trap `/weights` inside nested `max-h-[80vh]` scroll containers.
- **Don't** use decimal Tailwind utilities (`*.5`), off-scale odd spacing (`5`/`7`/`9`/`11`), arbitrary `text-[...]`/`tracking-[...]`/`border-[...]` values, or `rounded-(--radius-*)` syntax (enforced by ESLint).
