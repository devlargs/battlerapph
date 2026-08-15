# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Working rules

These apply to every change, no exceptions.

### No comments in generated code

Do not write comments. Not explanatory comments, not section banners, not
JSDoc, not "why" notes. Write code that reads clearly on its own — better
names, smaller functions, earlier returns — instead of narrating it.

The only comments allowed:

- Existing `@license` / `SPDX-License-Identifier` headers (never strip these).
- Compiler and linter directives: `@ts-expect-error`, `eslint-disable`, `<reference />`.
- Code intentionally commented out at the user's explicit request.

Put explanation in the chat response, not in the file.

### Every prompt gets a CHANGELOG entry

Every prompt that changes the code adds a line to `CHANGELOG.md` under the
`## [Unreleased]` heading, in the same commit as the change. Create the
`[Unreleased]` section if it is missing.

Keep the existing `feat:` / `fix:` / `misc:` prefix — the release workflow reads
it — but **write the description for a non-technical reader**. These lines are
shown to end users, not developers.

- Describe what a person notices, not what the code does.
- No file names, component names, hook names, CSS classes, or library names.
- No jargon: not "memoised", "hydration", "SSR", "token", "refactor".
- One line, plain language, present tense.

```
Good  - fix: the lyrics page no longer crashes when opening a battle from a link
Good  - feat: browse the venues where battles were held
Good  - fix: emcee names are now readable in light mode

Bad   - fix: guard playerRef against pre-onReady method access
Bad   - feat: add LocationDetail.tsx + useLocations hook
Bad   - misc: memoise rosterHits with useMemo
```

If a prompt changes nothing user-visible (tooling, types, comments), still add a
line, and describe the benefit plainly — e.g. `misc: general clean-up behind the
scenes`.

## Commands

```bash
npm run dev        # Vite dev server on port 3000
npm run build      # Production build (Nitro output in .output/)
npm run start      # Serve the built output: node .output/server/index.mjs
npm run test       # Vitest (run mode)
npx vitest run src/lib/battle-lyrics/lyrics-structure.test.ts   # single test file
npx vitest -t "name of test"                                    # single test by name
npx tsc --noEmit   # typecheck (no lint script exists in this repo)
```

There is no ESLint/Prettier setup. `tsconfig.json` is strict and includes `noUnusedLocals`/`noUnusedParameters`, so unused imports are type errors.

`npx tsc --noEmit` has a standing baseline of pre-existing errors (watch-sidebar
`note`/`techniques`, `references.ts`, `router.tsx`). Compare against the baseline
count rather than expecting zero.

## Architecture

TanStack Start (SSR React 19 + Nitro) frontend for Battle Rap PH. **This app has no backend of its own** — it is a pure client of four external services. All data access goes through `src/services/`, never directly from components.

### Data sources (one folder per transport under `src/services/`)

| Folder | Transport | Used for |
|---|---|---|
| `graphql/` | POST to `NEXT_PUBLIC_API_URL` via `utils/fetchGraphQL.ts` | Canonical battle/emcee/event/location detail, verses, verse groups, rhyme tags, references, leaderboards, collection counts |
| `meilisearch/` | POST to `VITE_MEILISEARCH_HOST` via `meilisearch/client.ts` | All list/browse/search screens and omnisearch |
| `http/` | REST to `NEXT_PUBLIC_HTTP_URL` via `utils/requestApi.ts` | Auth, users, line annotations |
| `wordpress/` | WP REST v2 (`VITE_WORDPRESS_URL`) | Blog |

Meilisearch index names are environment-scoped — build them with `meilisearchIndexUid(environment, name)` from `src/config/meilisearch.ts`, never hardcode. Each search/WordPress config exposes an `isConfigured` guard; hooks pass it as React Query's `enabled` so missing env degrades gracefully instead of throwing.

Filterable attributes differ per Meilisearch index — check before assuming:
`battles` → `emceeIds, eventId, leagueId, promo, type` (no `slug`); `events` →
`leagueId, locationId, slug`; `lines` → `battleId, eventId, leagueId,
roundNumber, speaker`; `emcees` → `slug` only. Anything not listed (e.g. an
emcee's `imageSource`) has to be filtered client-side after fetching a large
enough pool.

Every index caps `pagination.maxTotalHits` at 1000, so search can never page
past the 1000th document. To enumerate a whole collection (sitemaps, exports),
use the GraphQL `battles`/`emcees`/`events`/`locations` connections, which
expose `pageInfo.totalCount` and real paging — see `services/graphql/sitemap.ts`.
Note `battles.displayedAttributes` omits `verseClean`, so battle hits never
carry verse text; only the `lines` index returns `text`.

Env vars use two prefixes (both allowed by `envPrefix` in `vite.config.ts`): `NEXT_PUBLIC_*` (legacy, from the Next.js predecessor) and `VITE_*`. `NEXT_PUBLIC_*` values are read through the typed `src/lib/env.ts` object; `VITE_*` ones through the `src/config/` helpers. Because they are baked in at build time, `Dockerfile` must declare each one as an `ARG`+`ENV` — **adding a new public env var requires editing the Dockerfile too.**

### Layering

`routes/` → `components/` → `hooks/` → `services/` → `utils/`, with `lib/` holding pure domain logic.

- **Routes are thin.** A file in `src/routes/` parses params/search and renders a component from `src/components/`; it holds no data logic. Search params are validated with a zod-backed validator (e.g. `lib/watch-search.ts`).
- **Hooks own fetching.** Every query goes through `useApiQuery`/`useApiMutation` in `utils/query-helpers.ts`, which apply the shared 5-min staleTime / 30-min gcTime / no-refetch-on-focus defaults. Don't call `useQuery` directly.
- **`lib/` is pure.** No React, no fetch — transformation, parsing, and derivation only. This is where tests belong.
- Imports use the `#/*` alias for `src/*` (`@/*` also resolves, but `#/` is the convention in existing code).

### Routing

File-based routing; `src/routeTree.gen.ts` is generated by the Vite plugin — never edit it by hand, and expect it to show up dirty in `git status`. Everything user-facing lives under the `_app` pathless layout, whose component is `AppShell` (nav + footer + auth overlay). `AppShell` special-cases watch mode: it regex-matches `/battles/:id/watch` and renders a full-screen, chrome-free `Outlet` with `battlerap-watch-mode` classes on `html`/`body`.

### The watch/lyrics feature

This is the most involved part of the codebase and spans four directories:

- `lib/battle-lyrics/` — pure domain. `map-battle-lyrics.ts` converts the GraphQL `BattleDetail` into the `BattleLyricsData` view model; `lyrics-structure.ts` derives round → speaker → line sections from flat verse lines (round markers are parsed out of the text itself, and speakers are matched back to emcee aliases); `rhyme-tags.ts` turns syllable ranges into renderable text segments; `annotation-span.ts`/`annotation-segments.ts` do the same for annotation offsets; `verse-groups.ts`, `mc-filter.ts`, `references.ts` cover the rest. `types.ts` here is the source of truth for lyric types.
- `hooks/watch/` — one hook per piece of UI state (view mode, size, theme, MC filter, rhyme highlights, nav expansion), each persisted through `use-watch-storage.ts` (localStorage, SSR-safe).
- `components/watch-sidebar/` — the sidebar UI. It has its own local `ui/` primitives and its own light/dark theming via `lib/watch-sidebar/sidebar-theme.ts` helpers (`sidebarThemeClass(theme, ...)`), because the sidebar can be light while the rest of the app is always dark.
- `components/battle-lyrics/` — the player-side pieces (YouTube embed, annotation/correction drawers). Some components (`RhymeHighlightedText`) exist in both folders with different theming — check which one you're editing.

Playback is driven by `hooks/use-youtube-player.ts`; line highlighting is timestamp-driven off the player's current time, and clicking a line seeks.

`playerRef.current` is assigned as soon as `new YT.Player()` returns, but the
iframe API only attaches the player's methods when it fires `onReady`. A truthy
ref is not proof the player is callable — probe for the specific method
(`typeof player?.seekTo === 'function'`) before calling it.

### Auth

Token-only JWT flow. The access token lives in localStorage under an obfuscated key from `src/constants/storage.ts` (`STORAGE.accessToken` — the literal values are intentionally opaque strings; always go through this constant). Both `fetchGraphQL` and `requestApi` read it themselves. A 401 on an authenticated `requestApi` call clears the token and dispatches a global `auth:logout` window event, which `useAppAuth` listens for to reset the Zustand store in `store/useAuthStore.ts`. The user object is rehydrated by decoding the user id out of the token (`utils/jwt.ts`) and refetching.

### Styling

Tailwind v4 (CSS-first, configured in `src/styles.css` — there is no `tailwind.config.js` despite `components.json` referencing one). shadcn is configured with the `radix-lyra` style and Phosphor icons, though existing code mostly imports `lucide-react`. Feature-scoped CSS (`styles/watch-sidebar.css`, `styles/blog-content.css`) is imported directly by the component that needs it.

`src/styles/tokens.css` is the single source of truth for every colour, type,
spacing, radius and motion value. Nothing else should carry a raw colour. Both
themes are driven by `data-theme` on `<html>`; see the "Design system" section
of `README.md` for how to swap the palette and what `.tile`, `.label`,
`.on-art`, `.reveal` and `.bento` are for.

Custom classes live in `@layer components` so Tailwind utilities can override
them per element. Do not move them out of that layer — unlayered, `.label`
silently beats every `text-*` utility placed next to it.

### Deployment

Railway. `nixpacks.toml` builds and runs `npm run start`; the `Dockerfile` is the alternative path and needs build args for every public env var (see above).
