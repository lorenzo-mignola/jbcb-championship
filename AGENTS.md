You are able to use the Svelte MCP server, where you have access to comprehensive Svelte 5 and SvelteKit documentation. Here's how to use the available tools effectively:

## Available MCP Tools:

### 1. list-sections

Use this FIRST to discover all available documentation sections. Returns a structured list with titles, use_cases, and paths.
When asked about Svelte or SvelteKit topics, ALWAYS use this tool at the start of the chat to find relevant sections.

### 2. get-documentation

Retrieves full documentation content for specific sections. Accepts single or multiple sections.
After calling the list-sections tool, you MUST analyze the returned documentation sections (especially the use_cases field) and then use the get-documentation tool to fetch ALL documentation sections that are relevant for the user's task.

### 3. svelte-autofixer

Analyzes Svelte code and returns issues and suggestions.
You MUST use this tool whenever writing Svelte code before sending it to the user. Keep calling it until no issues or suggestions are returned.

### 4. playground-link

Generates a Svelte Playground link with the provided code.
After completing the code, ask the user if they want a playground link. Only call this tool after user confirmation and NEVER if code was written to files in their project.

## UI Icons

UI icons are provided at build time via **`unplugin-icons`** (`compiler: 'svelte'`, offline-PWA safe, tree-shaken):

- Standard UI icons: import from `~icons/fluent/*` (`@iconify-json/fluent`, <https://icones.js.org/collection/fluent>).
- Live **Match** IJF referee-gesture icons: import monochrome `currentColor` icons from `~icons/fluent-emoji-high-contrast/*` (`raised-hand`, `palm-down-hand`, `index-pointing-up`, `raised-back-of-hand`).
- Brand icons not in Iconify (currently only `src/lib/icons/google-icon.svelte`) remain local Svelte components.

## Styling & Tailwind Conventions

Enforced by `eslint-plugin-better-tailwindcss` in `eslint.config.js`:

- **Integer spacing scale only**: use `1`, `2`, `3`, `4`, `6`, `8` — never decimal values (`*.5`) or off-scale odd steps (`5`, `7`, `9`, `11`).
- **Standard tokens only**: avoid arbitrary `text-[...]`, `tracking-[...]`, `leading-[...]`, and `border-[...]` classes (keep `clamp()` only for `/view` projection CSS), and use `rounded-base` / `rounded-container` instead of `rounded-(--radius-*)`.
- **Uniform icon sizes**: use `size-4` (inline/buttons/back-links), `size-5` (AppBar/prominent/card icons), and `size-6` (large actions).
- **Minimal classes**: rely on canonical/shorthand Tailwind classes and existing `@utility` rules in `src/routes/layout.css` without duplicating inherited properties.

See `DESIGN.md` for full visual, color, typography, button-sizing, and component conventions.
