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

### SEO first

Search is how people find this site. Weigh the effect on search before writing
or removing anything on a public page.

- Main content, headings and links are in the server HTML, never added by
  JavaScript only.
- Before removing or hiding text that names a battle, emcee, event, league,
  "lyrics" or "verses", keep it crawlable: visible text elsewhere on the page
  first, else a hidden heading that labels real content, plus the title,
  description or structured data. Never hide text that does not describe what
  is on the page.
- Every new public page has its own title, description, canonical address, one
  `h1`, structured data where a type fits, a sitemap entry and a link from
  another page.
- Keep addresses stable; answer 301 from the old one when one must change.
- Structured data describes only what the page shows, from the same source as
  the page's text (`lib/lyrics-title.ts` feeds both the lyrics heading and
  `lyricsPageJsonLd`).
- Speed is part of it: see "Page weight".
- Text about the whole site covers every league (FlipTop, Motus and others),
  never FlipTop alone. Keep the word "FlipTop" in it: people search for it.
- When a request would hurt search, do it in the way that hurts least and say
  so.

#### Keep the sitemap and llms.txt current

Archive content reaches `/sitemap.xml` and `/llms.txt` by itself. These parts
are kept by hand, so update them in the same commit as the change:

| When this changes | Update |
| --- | --- |
| The words of `/about`, `/contact`, `/privacy` or `/terms` | its date (`*_LAST_UPDATED` in `constants/text-pages.ts`, `lastUpdated` in `constants/legal.ts`) and the stored pair in `lib/seo/text-page-dates.test.tsx` |
| A public page is added, renamed or removed | `lib/seo/sitemap.ts` and `lib/seo/llms.ts`; a page kept out of them goes in `LEFT_OUT` in `lib/seo/route-coverage.test.ts` with the reason |
| What needs JavaScript, entries per page, how records are counted, how transcripts are made, how to cite, an address pattern | the advice in `lib/seo/llms.ts` (no test can catch this one) |
| A kind of content is added | `SITEMAP_KINDS`, the `web_sitemap_*` functions (a migration and its check) and both files above |

Never change a date when the words did not change: search engines stop
trusting last-modified dates that are wrong.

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
npm run test       # Vitest (run mode, uses vitest.config.ts, not the app's Vite plugins)
npm run typecheck  # tsc --noEmit
npm run check:entry-size   # after a build: fails when the entry script is over its limit
npx vitest run src/lib/watch-search.test.ts   # single test file
npx vitest -t "name of test"                                    # single test by name
```

There is no ESLint/Prettier setup. `tsconfig.json` is strict and includes `noUnusedLocals`/`noUnusedParameters`, so unused imports are type errors.

`npm run typecheck` is clean; keep it that way.

Tests run under `vitest.config.ts`, which loads only the React plugin. The
TanStack Start / Nitro plugins in `vite.config.ts` are for the app build; tests
belong in `lib/` and must not need them.

## Architecture

TanStack Start (SSR React 19 + Nitro) frontend for Battle Rap PH. **This app has no backend of its own** — it reads and writes Supabase (Postgres + RLS, Auth, Edge Functions) with the public anon key. The schema, RLS rules and every SQL function it calls live in `supabase/` at the repo root (see `supabase/CLAUDE.md`). All data access goes through `@battlerapph/data` (`packages/data`, see its `CLAUDE.md`), never directly from components. `src/services/` keeps only what is website-only: the Supabase client setup, the SSR prefetch helper, and the sitemap and `llms.txt` queries.

### Data sources

| Folder | Transport | Used for |
|---|---|---|
| `@battlerapph/data` | `supabase-js` via `callRpc()` and the client the website supplies | Everything except the sitemap: detail pages, browse/search lists and their query options, omnisearch, leaderboards, site stats, annotations, auth, the signed-in user's profile, lyric mapping |
| `services/supabase/` | `getSupabase()` in `client.ts`; `sitemap.ts` | Creates the browser or server client and hands it to the package (`configureWebData()`, called in `getRouter()`); sitemap queries |

Reads go through `web_*` SQL functions (migration
`supabase/supabase/migrations/20261202000300_web_functions.sql`). Each returns
JSON already in the view-model shape the components use (camelCase, `_id`,
the old field names), so the service layer only types and forwards it:

- Detail: `web_battle_detail`, `web_emcee_detail`, `web_event_detail`,
  `web_location_detail`, `web_league_detail` take an id **or** a slug and return `null` when nothing
  matches — loaders turn `null` into `notFound()`.
  An address by id or former slug answers 301 to the slug address
  (`lib/former-slug.ts`), so link with `slug ?? id`.
- Lists: `web_emcee_battles`, `web_event_battles`, `web_location_events`,
  `web_locations`, `web_recent_battles`, `web_featured_battle`.
- Battle page: `web_battle_emcee_battles(p_battle_id, p_limit)` returns each
  emcee's most viewed other battles as light rows ("More from <emcee>"); do not
  use `web_emcee_battles` there, its full cards undo the page-weight work.
  `lib/seo/battle-seo.ts` builds the title (65 characters, year kept), share
  image (`maxresdefault` only when `youtubeHdThumbnail`) and `noindex` (no
  transcript); `lib/seo/battle-clips.ts` the video clips (rounds, else emcee
  verses of 8+ lines).
- Search: `web_search_battles` / `web_search_emcees` / `web_search_events`
  return `{ hits, totalHits, limit, offset }` with real totals (no 1000-hit
  cap); `web_omnisearch` returns a few of each in one call;
  `web_filter_leagues` / `web_filter_events` feed the filter dropdowns.
  Matching is trigram `ILIKE` + word similarity on names/aliases; better
  matches rank first and the chosen sort orders within a rank. Every public
  search does bounded work per call (issue #14): the box's Lines group pages
  through `web_search_verse_lines` (keyset cursor `{ battleId, lineId }`, most
  viewed battles first, at most 30 battles read per call, totals from
  `lyric_words.line_count`, nothing under 2 characters; omnisearch's own
  `verses` from `web_quick_search_lines` are left for the mobile app), and battle search matches lyrics through the word index only
  for 3+ characters (every query word starts a word anywhere in the lyrics).
  Battle search ranks battles whose emcees are all named in the query first, in
  any order, and `web_search_subject` drops words such as "lyrics" and "verses"
  before comparing names.
  `web_search_lines` (full scan and count) is not callable with the anon key;
  do not build a client feature on it.
- Emcee page SEO: `web_emcee_latest_events(p_emcee_id, p_limit)` returns the
  latest events with a date and venue for the person's `performerIn`. An emcee
  with no bio gets `emceeArchiveSummary` (`lib/seo/page-snippets.ts`) on the
  page, in the search description and in the structured data. Never store it.
  A real name on record (`emceeFullName`) goes into the person's `givenName`,
  `familyName` and `alternateName`, and into the search description. Accolades
  go into the person's `award` and, best first and at most 3, into the search
  description; `accoladeNames` drops their emoji in both.
- Battle years: `web_battle_years` (year, count, latest update) and
  `web_year_battles(p_year)` feed `/battles?year=2019` (`BattleYear.tsx`),
  the year links and `/sitemaps/pages.xml`. Years follow the event date in
  Philippine time. `year` resets the other search settings, so each year has
  one address; keep it a query, not `/battles/year/…`, because the mobile app
  claims `/battles/*` links as battles.
- Emcee letters: `web_emcee_letters` (letter, count, latest update) feeds the
  letter links (`EmceeLetterLinks.tsx`) and `/sitemaps/pages.xml`;
  `/emcees?letter=a` (`other` for digits and symbols) filters
  `web_search_emcees` through `p_letter` and resets the query and sort. Card
  wins and losses are the FlipTop 1v1 record (`emcee_records`), so label them.
  `/emcees?league=<slug>` filters through `p_league_id`, `/battles?league=<slug>`
  through `web_search_battles`; both are `noindex`, canonical to themselves, and
  their totals equal the league page's counts, which link to them.
  `/emcees` opens on the most viewed; letter pages stay A to Z (`emceesOrder`).
  Both alphabetical sorts are `noindex`.
- No ids in addresses: `league` in the address is the league's slug. The
  loaders of `/events`, `/battles`, `/emcees` and `/tournaments` turn it into
  an id with `matchLeagueFilter` (`services/query-options/league-filter.ts`),
  answer 301 when it is an id or a former slug, and return `leagueId` for the
  page's queries. Links and dropdowns use `leagueHandle(league)`.
- Event years: `web_event_years` (year, count, latest update; one league's with
  `p_league_id`) feeds the year
  links (`EventYearLinks.tsx`), the year range in the `/events` description
  and `/sitemaps/pages.xml`; `/events?year=2019` filters `web_search_events`
  through `p_year` and resets everything but the league and the page. `/events` with a league
  or another sort is `noindex` and canonical to itself (`eventsPath`).
- Event views are YouTube views, never page visits: each `web_search_events` hit
  carries `totalViews` (main battles and their parts; `/events?sort=views_desc`
  orders by it and shows it on the cards), and the event page adds up its loaded
  battles with `totalYoutubeViews`. Both must count the same battles.
- Event page: `web_event_neighbours(p_event_id)` returns the league's previous
  and next event (Philippine day, then name). Results are in the server HTML
  (`EventBattleLine.tsx`, `lib/event-results.ts`); the inline script in
  `__root.tsx` sets `data-hide-results` on `<html>` so `.result-line` stays
  invisible until hydration for visitors who hide results. Give any other
  server-rendered result that class; the emcee page's outcome markers and
  "Records by format" have it too, and `HiddenResultsNotice` is the shared
  "Reveal results" bar. `lib/seo/event-seo.ts` reads the poster's
  size from its address (`--w=640--h=960`) and picks the `summary` card unless
  it is landscape.
- Venue list: `web_locations` returns each venue with `eventCount`,
  `firstEventYear` and `lastEventYear`. `lib/venue-regions.ts` groups them into
  region sections (`/locations#central-visayas`); keep it anchors, not a
  filter, so crawlers read every region. Venue cards load `cardImage` (a small
  stored copy) and fall back to `imageSource`. `AppShell` resets the scroll on
  navigation only when the address has no hash.
- Venue page: `lib/venue-map.ts` decides what is framed (embed addresses only)
  and derives the Google Maps link and coordinates from the embed address
  (`mapEmbedPlace` in `@battlerapph/utils`; no coordinates for a map dragged
  off its pin). `web_location_stats` feeds the summary
  (`lib/venue-summary.ts`); the loader calls `fetchLocationLineups` outside the
  query cache because only the structured data needs the performers.
- League list: `web_leagues` returns every league, most events first, with its
  counts and `firstEventYear`/`lastEventYear`. `/leagues` (`Leagues.tsx`) is
  linked from the footer only, not from the header or the fallback pages.
- League page founders: `founderProfiles` of `web_league_detail` feeds
  `LeagueFounders.tsx` and the organisation's `founder`; a founder linked to an
  emcee in the admin links to the emcee page, and the database fills their
  empty name and links from the emcee. One founder gets a portrait that
  stretches to the league column's height from 1024px; several get a list.
- Tournament list: `web_tournaments` returns each `champion` and `runnerUp`
  (`ChampionsTable.tsx`). Page text follows the champion, never `isComplete`;
  the title and description are built from the series names present
  (`tournamentsTitle`), and the shared picture is the newest one of at least
  600 by 315 (`tournamentsShareImage`).
- Tournament page: `web_tournament_detail` also returns `venues`, `previous`
  and `next`. `tournamentSummary` (`lib/tournament-view.ts`) reads the bracket
  view, so hidden results remove it. `tournamentJsonLd` returns `null` for an
  undated tournament. Event and tournament neighbours share
  `components/ui/NeighbourLinks.tsx`.
- Text pages (`/about`, `/contact`, `/privacy`, `/terms`) share `TextPage.tsx`.
  Their date changes with their text (see "Keep the sitemap and llms.txt
  current"): the legal pages show it and the sitemap sends it. `ContactForm`
  stays disabled
  until hydration, or an early send would put the message in the address.
- List pages are server-rendered up to `SSR_MAX_LIST_PAGE` (500) and indexed
  up to the last page that has results (`lib/seo/list-search.ts`); a deep
  offset costs the same as page 1. Only page 1 of `/battles?sort=recent` is
  indexed.
- `web_reference_leaderboards`, `web_site_stats`, `web_battle_annotations`,
  `web_previous_editors`.
- Sitemap: `/sitemap.xml` is an index built from `web_sitemap_index(p_chunk)`
  (per kind, the latest update of each 10,000-row slice); `/sitemaps/pages.xml`
  and `/sitemaps/<kind>[-<n>].xml` render one slice each from
  `web_sitemap_page` (paged `{ items, totalCount }`, ordered by creation so
  slices stay stable; venues dated by their latest event; battles only once
  they have a transcript, with their `video` for `lib/seo/sitemap-video.ts`).
- Guide for AI assistants: `/llms.txt` (`lib/seo/llms.ts` builds the text,
  `services/supabase/llms.ts` loads the live parts). It tells assistants which
  parts of a page need JavaScript, how records are counted and how to cite
  (when to update it: "Keep the sitemap and llms.txt current"). A
  part that fails to load is left out and the answer is `no-store`.

Functions returning JSON are not capped by PostgREST's max rows; prefer that
over set-returning functions for anything that can grow. Adding a function
means a new migration plus a check in `tools/src/migration-checks/web.mjs`
(`npm run test -w battlerapph-tools` from the repo root).

Writes the site makes directly: `line_annotations` inserts (RLS stamps
`created_by`), updates and deletes (owner or admin by RLS; a refused write
matches zero rows, so the service selects `id` and treats an empty result as
`unauthorized`), and the user's own `profiles` row. Lyric line
corrections go through `submitLineCorrection` (`@battlerapph/data`, `verse`
feedback through `submit`, with a reCAPTCHA v3 token from
`services/recaptcha.ts`, which loads Google's script only once a correction
form opens; with no site key nothing is sent). A form that sends a token calls
`useRecaptchaForm` (`hooks/use-recaptcha-form.ts`), which loads the script and
sets `data-recaptcha-form` on `<html>` while the form is open; `styles.css`
hides Google's badge without it. `hooks/use-line-corrections.ts` sends
in the background after the editor has closed and keeps each line's state for
the visit: status and sent text ("Pending review" from the moment it is
submitted, with no loading indicator; "Not sent" with the draft and the reason,
also shown as a toast, when the send fails; actions on one line run one after
the other, and only the latest changes what it shows) and text typed but not sent. The pencil swaps the line's text
for `components/line-correction/LineCorrectionEditor` (form state in
`hooks/use-line-correction-form.ts`; Enter sends, Escape cancels; on a pending
line it holds the sent text and offers "Update correction", through
`updateLineCorrection`, and "Withdraw") and
`LineCorrectionNote` shows the user's own sent text under the line; the battle
page and both watch views share them. The editor is marked `data-line-editor`
so `LineActionPortal` still offers the pencil on other lines while it has focus;
signed-out visitors can draft, and the submit button opens sign-in through the
`store/useAuthPrompt.ts` store, which also drives `AppShell`'s sign-in dialog.
The header avatar opens `AccountMenu.tsx` (links in `ACCOUNT_LINKS`, shared with
the small-screen menu): `/account/settings` (`AccountSettings.tsx`: picture,
username, password, delete), `/account/preferences` (`AccountPreferences.tsx`:
theme, hide results, privacy) and `/account/feedbacks` (`AccountFeedbacks.tsx`).
They share `components/account/AccountPage.tsx`, and `useAccountStatus` tells
signed out from still loading. `/account/settings#delete-account` is the account
deletion address given to the app stores: never move it, and keep its signed-out
steps in the server HTML and true to what `delete-account` does.
The Feedbacks page's `MyFeedbackSection` (`hooks/use-my-feedback.ts`) lists the
signed-in user's own feedback through `fetchMyFeedback` (`web_my_feedback`)
and withdraws a pending item through `withdrawFeedback` (`withdraw_feedback`).
`components/feedback/FeedbackEntry.tsx` draws one item there and on the public
user page (`/user/$username`, `UserPage.tsx`, `userFeedbackQueryOptions`), which
always lists a user's annotations (`AnnotationEntry.tsx`, paged by
`?annotations=`) and props, and their feedback (paged by `?page=`) only while "Show my feedback publicly" is on, as it is
for new accounts
(`PrivacySection.tsx`, `hooks/use-show-feedback.ts`). User pages are `noindex`,
not in the sitemap (they repeat lyrics and text of other pages) and `no-store`,
so turning the switch off works at once. `components/ui/LastUpdatedBy.tsx` ends
each detail page; it loads in the browser near the foot of the page for the same
reason, so never put the name in the cached HTML. Link to a user with `UserLink`.
Likes and dislikes are `components/votes/VoteButtons.tsx` with
`hooks/use-contribution-votes.ts`, one call per list of ids, browser-only like
battle votes; the user page and the watch mode annotation panel share them. The
panel is drawn above every dialog, so it closes before sign-in opens.
Every "Suggest a correction" is `components/ui/SuggestCorrectionButton.tsx`, in
page headers and section heads alike: never restyle it or write another one, a
wrapper gives it its margin.
The one in the emcee profile's header (`components/emcee/SuggestEmceeEditDialog.tsx`,
`hooks/use-emcee-edit-form.ts`) sends one field at a time through
`submitEmceeEdit` (`emcee` feedback through `submit`, the fields and limits in
`EMCEE_EDIT_FIELDS`), with the same sign-in gate and reCAPTCHA as lyric
corrections; hometown is not offered. The avatar (field `image`) has its own
inputs (`AvatarSuggestionField.tsx`, `hooks/use-picture-draft.ts`): a browsed
or pasted picture is shrunk to webp in the browser
(`services/suggested-picture.ts`) and sent as `picture`; a pasted link is sent
as `content`, `https://` only (the CSP loads no other pictures), once its
preview has loaded. `SuggestedPicture.tsx` shows it in "Your feedback".
The battle page's emcee section head has "Suggest a correction"
(`components/battle/SuggestMatchupCorrectionDialog.tsx`,
`hooks/use-matchup-correction-form.ts`): free text about the lineup, sent
through `submitMatchupCorrection` (`battle` feedback with field `matchup`),
same gate and reCAPTCHA; the admin reviews it but never applies the text.
The Battle details section head (`BattleFacts.tsx`) has one too
(`components/battle/SuggestFactsCorrectionDialog.tsx`,
`hooks/use-facts-correction-form.ts`): the visitor picks a fact from
`battleFactChoices` (`lib/battle-facts.ts`; Match, Result and Video rows minus
the YouTube counts, winner "Hidden" while results are hidden) or "Something
else", and `submitFactsCorrection` sends `battle` feedback with field `facts`
and content `<Fact>: <text>`. On the event and battle pages "Venue" lists every
venue (`VenueChoiceField.tsx`) and "Something else" brings the text box back; a
picked venue is sent as `Venue: <exact name>`, which the admin matches by name to
apply it, so never add anything to that text. No other battle fact is applied.
The event page header has "Suggest a correction" too (`EventDetail.tsx`):
the same dialog with `page="event"` and choices from `eventFactChoices`
(`lib/event-facts.ts`: name, league, date, venue, poster, battles on the card),
sent as `event` feedback with field `facts`. The tournament page header has
it as well (`TournamentDetail.tsx`, `page="tournament"`, choices from
`tournamentFactChoices` in `lib/tournament-facts.ts`; champion and bracket
read "Hidden" / "Results hidden" while results are hidden), and so does the
venue page (`LocationDetail.tsx`, `page="location"`, choices from
`locationFactChoices` in `lib/location-facts.ts`; sent as `location` feedback
with field `facts`, next to the older phone/address/email fields).
The league page header has it too (`LeagueDetail.tsx`, `page="league"`, choices
from `leagueFactChoices` in `lib/league-facts.ts`; sent as `league` feedback
with field `facts`, next to the older `about` field).
The emcee page's Battle history head has it too (`EmceeDetail.tsx`,
`page="emcee"`, its own `wording`, choices from `battleHistoryChoices` in
`lib/battle-history-choices.ts`: "A missing battle", then every battle whatever
the filters; sent as `emcee` feedback with field `facts`, never applied).
Battle reviews (`components/battle/BattleReviews.tsx`,
`hooks/use-battle-reviews.ts`, `lib/battle-reviews.ts`) are loaded in the
browser only, never in the battle loader: the page is cached for an hour, so a
server-rendered list would hide a review its author just posted. The list
pages through `battleReviewsQueryOptions` (`web_battle_reviews`, 20 at a
time), the signed-in visitor's own review comes from `web_my_battle_review`
and is shown above the list instead of inside it, and writes go straight to
`battle_reviews` (owner by RLS; admins may delete any).
Community votes (`components/battle/CommunityVotes.tsx`,
`hooks/use-battle-votes.ts`) are browser-only for the same reason: the tally
comes from `web_battle_votes` and `setBattleVote` answers with the new one.
The battle page's guided tour (`components/battle/BattleTour.tsx`, loaded on
demand; `hooks/use-battle-tour.ts`; steps and card placement in
`lib/battle-tour.ts`) finds its parts by `data-tour`; a missing part drops its
step. "Skip" is kept in session storage, "Do not show this again" and "Done" in
local storage, both under `STORAGE.battleTour`.
Contact and page feedback go
through the `submit` edge function, YouTube view refreshes through `youtube`
(contracts in `supabase/CLAUDE.md`): `useBattleDetail` asks for a recount in the
browser when the counts are a day old (`battleVideoCountsQueryOptions`) and
merges the answer over the stored battle; a refusal is silent.

Images are stored as full public URLs (`image`, falling back to
`image_source`); render them as is. Emcees and events also have small copies,
null when missing: use `faceImage` for boxes of 80 px or less
(`resolveEmceeFace`) and `cardImage` for cards, falling back to the picture.
Do not offer the original in a list's `srcSet`: a 3x phone would pick it. Large
pictures (emcee and venue pages) offer both through `pictureSrcSet`.

`isSupabaseConfigured()` (`src/config/supabase.ts`) is the guard hooks pass as
React Query's `enabled`, so missing env degrades gracefully instead of throwing.

### Environment

| Variable | Used for |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Public anon key (safe in the bundle; RLS is the boundary) |
| `VITE_SITE_URL` | Canonical site URL for SEO and sitemaps |
| `VITE_INDEXABLE` | `true` only on the production service: lets search engines index the site and turns Google Analytics on. Anything else (or unset) means `noindex` and no analytics |
| `VITE_GOOGLE_ANALYTICS_ID` | GA4 measurement ID (`G-…`); used only when `VITE_INDEXABLE` is `true`, and never on localhost. Unset means no analytics tag. Read through `src/lib/env.ts` |
| `VITE_RECAPTCHA_SITE_KEY` | reCAPTCHA v3 site key for lyric line corrections, emcee suggestions, lineup and facts corrections; unset means none of them can be sent. Read through `src/lib/env.ts`; its secret is `RECAPTCHA_SECRET_KEY` on the Supabase project |
| `VITE_MAINTENANCE_MODE` | `false` turns the maintenance page off; anything else (or unset) answers every page with 503 and the maintenance notice |

`apps/web/.env.example` lists them. They are baked in at build time: Railway
passes the service's variables to the build, so a new variable only needs
adding on the service (and to `.env.example`), followed by a redeploy. Only the
`VITE_` prefix is exposed (`envPrefix` in `vite.config.ts`).

### Layering

`routes/` → `components/` → `hooks/` → `@battlerapph/data` → `utils/`, with `lib/` holding pure website-only logic (`lib/battle-view.ts` maps battle rows to the page's view model).

- **Routes are thin.** A file in `src/routes/` parses params/search and renders a component from `src/components/`; it holds no data logic. Search params are validated with a zod-backed validator (e.g. `lib/watch-search.ts`).
- **Hooks own fetching.** Archive data (anything a page is server-rendered with) goes through `useArchiveQuery` in `utils/query-helpers.ts`, which keeps it for an hour; signed-in data and queries with their own lifetime go through `useApiQuery` (5-min staleTime unless the options set one); writes through `useApiMutation`. Don't call `useQuery` directly.
- **`lib/` is pure.** No React, no fetch — transformation, parsing, and derivation only. This is where tests belong.
- **Cross-app helpers live in `@battlerapph/utils`** (`packages/utils`): YouTube ids and URLs, `m:ss` timestamps, dates and the featured month, battle-format labels, view counts, text (truncate, strip HTML, search highlights), shuffle, search patterns and paging. Import from there instead of writing a local copy, and put a new helper there when the admin or the mobile app could use it too.
- Imports use the `#/*` alias for `src/*` (`@/*` also resolves, but `#/` is the convention in existing code).

### Routing

File-based routing; `src/routeTree.gen.ts` is generated by the Vite plugin — never edit it by hand, and expect it to show up dirty in `git status`. Everything user-facing lives under the `_app` pathless layout, whose component is `AppShell` (nav + footer + auth overlay). `AppShell` special-cases watch mode: it regex-matches `/battles/:id/watch` and renders a full-screen, chrome-free `Outlet` with `battlerap-watch-mode` classes on `html`/`body`.

### The watch/lyrics feature

This is the most involved part of the codebase and spans four directories:

- `@battlerapph/data` (`packages/data/src/lyrics/`) — pure domain, shared with the mobile app. `map-battle-lyrics.ts` converts the `BattleDetail` returned by `web_battle_detail` into the `BattleLyricsData` view model; `lyrics-structure.ts` derives round → speaker → line sections from flat verse lines (round markers are parsed out of the text itself, and speakers are matched back to emcee aliases; `SPEAKER nn` placeholders go to the emcees by line count, so which emcee is which is a guess, and the rest read "Host / others" on the battle page); `rhyme-tags.ts` turns syllable ranges into renderable text segments; `annotation-span.ts`/`annotation-segments.ts` do the same for annotation offsets; `verse-groups.ts`, `mc-filter.ts`, `references.ts` cover the rest. `types.ts` here is the source of truth for lyric types.
- `hooks/watch/` — one hook per piece of UI state (view mode, size, theme, MC filter, rhyme highlights, nav expansion), each persisted through `use-watch-storage.ts` (localStorage, SSR-safe).
- `components/watch-sidebar/` — the sidebar UI. It has its own local `ui/` primitives and its own light/dark theming via `lib/watch-sidebar/sidebar-theme.ts` helpers (`sidebarThemeClass(theme, ...)`), because the sidebar can be light while the rest of the app is always dark.
- `components/battle-lyrics/` — the player-side pieces (YouTube embed, annotation drawer). Some components (`RhymeHighlightedText`) exist in both folders with different theming — check which one you're editing.

On the battle page the section order is fixed by the markup (video and emcees,
lyrics, the rest), never by CSS `order`. `lib/transcript-fold.ts` splits a
transcript of more than 60 lines after line 40, and `.lyric-list[data-folded]`
in `styles.css` hides the rest on small screens only. Every line stays in the
server HTML, and a `#line-…` target opens the fold through `:has(:target)`.

Speaker colours follow the result, not the listing order: `resolveVoiceOutcomes`
(`@battlerapph/data`) gives each voice won (`mc-1`, blue), lost (`mc-2`, red) or
none (neutral: undecided, or Hide results on). `mcIndex` is only the filter key.

Verse group chips (`ReferenceChipList`, through `verse-group-link.ts`) stay in the
tab: a group of the same battle is a jump, one of another battle goes through
`useOpenBattleMoment`, which stores the current time in the entry being left (for
Back) and sets `playOnArrival` in the history state, never in the address. Opening
it in a new tab instead would leave the video blocked: browsers only start sound in
a page the visitor has clicked in. Other chips open a new tab.

The watch page is `noindex`, so its server HTML stays under 50 KB: the route
renders only `WatchLoadingFrame` (title, video area, links to the battle page)
until the browser takes over, and its loader drops the battle from the server's
query cache so the transcript is not embedded. Do not run the battle query
while server-rendering that route, and keep its loader data to a few fields.

Playback is driven by `hooks/use-youtube-player.ts`; line highlighting is timestamp-driven off the player's current time, and clicking a line seeks.

`playerRef.current` is assigned as soon as `new YT.Player()` returns, but the
iframe API only attaches the player's methods when it fires `onReady`. A truthy
ref is not proof the player is callable — probe for the specific method
(`typeof player?.seekTo === 'function'`) before calling it.

### Auth

Supabase Auth. `getSupabase()` returns a promise of a browser client
(`supabase-js` is imported on demand, so it stays out of the entry chunk; created on
first use, session persisted in localStorage, PKCE, picks up the OAuth
`?code=` on return) or, on the server, one anon client with no session — SSR
never sees a user. Email/password sign-in and sign-up and Google
(`signInWithOAuth`, redirecting back to the current page) live in
`@battlerapph/data` (`packages/data/src/queries/auth.ts`). Sign-up passes `first_name`/`last_name` as user
metadata; the database trigger creates the `profiles` row, then the chosen
username is written to it (if taken, the generated one stays and the user is
told). Email confirmation is off on the project, so sign-up signs in at once.

`watchAuth` (`services/auth-watch.ts`) creates the browser client on page load
only for a stored session or a `?code=` in the address. Otherwise it subscribes
when anything else calls `getSupabase()`, or when another tab stores a session,
so a signed-out visit to a text page never downloads `supabase-js`.

`useAppAuth` calls `watchAuth` and keeps the Zustand store in
`store/useAuthStore.ts` (`userId`, `user`) in step; the user object is the
caller's own `profiles` row (`fetchOwnProfile` in `@battlerapph/data`). Requests made
through the browser client carry the session automatically — never handle
tokens by hand. The production URL must be on the project's auth redirect
allow-list for Google sign-in to return.

A blocked account (`supabase/CLAUDE.md`) gets `account_blocked` on every
request. `services/blocked-account.ts` wraps the browser client's `fetch`, signs
out on this device and tells `useAppAuth`, which shows the message and reloads
the page's data as a visitor. The own-profile query repeats every minute and on
returning to the tab, so an idle page notices too.

### Security headers

Every response gets the static headers in `securityHeaders`
(`src/lib/security-headers.ts`: HSTS, `nosniff`, `Referrer-Policy`,
`X-Frame-Options: DENY`, `Permissions-Policy`, `Document-Isolation-Policy`)
through the `'/**'` entry in `src/lib/route-rules.ts`.
`Document-Isolation-Policy: isolate-and-credentialless` keeps cookies out of
requests for other sites' pictures (FlipTop portraits, YouTube thumbnails),
which Lighthouse counts against Best Practices; do not swap it for
`Cross-Origin-Embedder-Policy`, which blocks the YouTube, map and reCAPTCHA
frames. Social links (`components/social/SocialLink.tsx`) show a profile in a
window through its network's official embed; `lib/social-embed.ts` maps an
address to that embed. One that has none (X, which refuses browsers with a
rate limit, and YouTube handles) gets a panel with "Open in new tab" in the
same window. A league's or founder's website is framed only when its origin is
in `FRAMEABLE_WEBSITES`, which also feeds the CSP; add one after checking that
it sends no `X-Frame-Options` or `frame-ancestors`. Turn
stored YouTube handles into channel addresses, which can be shown, with
`npm run backfill:youtube-channels -w battlerapph-tools` (`-- run`). Facebook
gives some pages a full card, some a cut-off strip and some nothing, and the
browser cannot tell which, so the window first asks `/social/facebook`
(`src/server/facebook-frame.ts`), which reads Facebook's HTML. Anything but a
full card, a failure included, shows the panel. HTML pages also get a nonce-based
`Content-Security-Policy`: the request middleware in `src/start.ts` makes a
nonce per render and sets the header (production only; `vite dev` sends no
CSP), and `getRouter()` hands the nonce to the router, which stamps it on its
own scripts and on `HeadContent`. Any inline `<script>` you render yourself
needs `nonce={useRouter().options.ssr?.nonce}` and `suppressHydrationWarning`
(see `RootDocument`). JSON-LD blocks need nothing. Nitro's SWR cache stores
the header with the body, so a cached page keeps a matching nonce. A new
third-party script, frame, image host or API origin has to be added to
`contentSecurityPolicy()`; check a production build (`npm run build && npm
run start`) for violations in the browser console. Zod runs with
`jitless` (`src/integrations/zod/jitless.ts`, imported first by every module
that uses zod, today the login and signup forms) because its eval probe is a
CSP violation.

### Page weight

The entry script must stay within 150,000 bytes gzipped (`page-loading` spec).
`npm run check:entry-size` measures the last build and runs in
`ci-staging.yml`. `head()` stays in the entry with everything it imports, so
build titles, descriptions and structured data in the loader, return
`{ seo, scripts }` and let `pageHead` (`lib/seo/head-tags.ts`) turn it into
tags. Messages go through `useToast`, which downloads the toast library with
the first one (`store/useToastArea.ts`); never import `react-hot-toast`
elsewhere. Route
loaders are split with their components (`codeSplittingOptions` in
`vite.config.ts`), so a loader's imports (lyric mapping for battle SEO) load
with its route only. `AppShell` lazy-loads the sign-in dialog, the contact
form loads with `/contact` only, and `Navigation` lazy-loads the omnisearch
results; keep anything a first view does not need behind `lazy()` or a dynamic
`import()`. Barlow and Barlow Condensed are
self-hosted in `public/fonts/` (`src/styles/fonts.css`, latin subset, OFL) with
metric-matched Arial fallback faces named in the token font stacks; the root
route preloads Barlow Condensed 700 and the home route also 800, its
headline's weight (`lib/headline-font.ts`). Do not add a Google Fonts link.

The Google tag (`gtag/js`, 181 KB) is requested only after the window `load`
event, once the browser is idle (`loadGoogleTagAfterPage` in
`src/lib/analytics.ts`). The head keeps only the inline `dataLayer`/`gtag`
stub, where page views wait until the script arrives. Do not put the external
script back in the head.

### Status codes and maintenance

`src/start.ts` holds the request middleware. In maintenance mode it answers
every address except `isMaintenanceExempt` (`lib/maintenance.ts`: legal pages,
`robots.txt`, `llms.txt`, sitemaps, `/.well-known/`) with 503, `Retry-After` and a
script-free page (`server/maintenance-response.tsx`); never redirect instead,
search engines would drop the pages. Any answer of 500 or above is `no-store`,
and Nitro's cache stores only 200, 203, 301 and 308. A component that throws
while rendering would still go out as 200, so the middleware reads the finished
HTML and turns a failed render (`lib/failed-render.ts`) into 500.

In a list loader, use `requireForSsr` for the page's main query (a failure
answers 500) and `prefetchForSsr` for optional parts (a failure is ignored).
Swallowing the main query's error caches an empty list for 15 minutes.
Detail loaders read their main list (battle history, line-up, venue events)
through `loadMainList`: a failure answers 500 on the server and gives `[]` in
the browser, where the page shows an inline error (`isLoadingError`) instead.

`/debug` exists in `vite dev` only. `robots.txt` names no path: pages kept out
of search carry `noindex`, which a crawler can only read if it is not blocked.

In `server/compression.ts`, read a response's status before its body: on HEAD
requests the server library forgets the status once the body is touched.
`npm run smoke` (add `-- --maintenance` for a maintenance build) checks GET and
HEAD statuses of a production build.

### Page cache lifetimes

`ARCHIVE_LIFETIME_SECONDS` (`src/lib/archive-lifetime.ts`, one hour) is both the
oldest copy of an archive page the server may serve (`swr` plus `staleMaxAge` in
`src/lib/route-rules.ts`) and how long the browser treats archive data as
current. Keep them equal: if the browser's is shorter, visitors download a
cached page's data twice. Give every new `swr` rule a `staleMaxAge`. The
`staleTime` in `@battlerapph/data` applies to the mobile app only for this data,
because `useArchiveQuery` and `requireForSsr` replace it.

### Page cache and the query string

`searchNamesReadBy` in `src/lib/route-rules.ts` lists the search settings each
section's pages read. The cache varies only by those, and the server never sees
any other name (`fbclid`, `utm_*`). List settings come from the
`*_SEARCH_DEFAULTS` in `lib/list-search-params.ts`; when a detail page starts
reading a new name, add it to the list or the server ignores it.
`server/canonical-address.ts` puts the unread names back on redirects, so
campaign links to an old address still reach analytics.

### Compression

`src/server/compression.ts` is a Nitro global middleware (registered through
`handlers` in `vite.config.ts`). Nitro runs global middleware before the SWR
cache, so it re-encodes every page, fresh or cached: one plain cached body
serves Brotli, gzip and identity, and the CSP header and nonce pass through
untouched. It reads `Accept-Encoding` **before** calling `next()`, because the
cache swaps the request on a miss and the copy has no `Accept-Encoding`.
Negotiation and the compressible types live in `src/lib/content-encoding.ts`.
Static assets are pre-compressed at build (`compressPublicAssets`) and served
by Nitro's static handler, which runs before this middleware.

### Dates

Show a battle or event date with `components/ui/EventDate.tsx`, which writes a
`<time datetime>` with the Philippine calendar day. Never format one in UTC:
events are stored at Philippine midnight, so UTC is a day early.

### Styling

Tailwind v4 (CSS-first, configured in `src/styles.css` — there is no `tailwind.config.js` despite `components.json` referencing one). shadcn is configured with the `radix-lyra` style and Phosphor icons, though existing code mostly imports `lucide-react`. Feature-scoped CSS (`styles/watch-sidebar.css`, `styles/blog-content.css`) is imported directly by the component that needs it.

Every colour, type, spacing, radius, shadow and motion value lives in
`@battlerapph/tokens` (`packages/tokens/src`), shared with the mobile app.
`src/styles.css` imports the generated `@battlerapph/tokens/tokens.css`;
`src/styles/theme-aliases.css` only maps shadcn names onto those tokens.
To change a token, edit the package and run
`npm run tokens -w @battlerapph/tokens` (see `packages/tokens/CLAUDE.md`).
Nothing else should carry a raw colour. Both
themes are driven by `data-theme` on `<html>`; see the "Design system" section
of `README.md` for how to swap the palette and what `.tile`, `.label`,
`.on-art`, `.reveal` and `.bento` are for.

Small links inside a `.stretched` row take `.over-stretched`, which pads their
hit area by 6 px above and below without moving the text. Keep 12 px between
two lines of them and 8 px under the title, and cut long lines with
`overflow-x-clip text-ellipsis whitespace-nowrap`, not `truncate`, which clips
the hit area. Bracket links work from `MIN_LINK_ZOOM` up (`lib/bracket-zoom.ts`);
below it a tap zooms in.

Custom classes live in `@layer components` so Tailwind utilities can override
them per element. Do not move them out of that layer — unlayered, `.label`
silently beats every `text-*` utility placed next to it.

### Deployment

Railway, with its automatic Node build (Railpack, no Dockerfile) from the
repo root: build `npm run build -w webapp`, start `npm run start -w webapp`,
Node from `RAILPACK_NODE_VERSION=25` (matches `engines`). Watch paths (a
service setting on Railway, not a file) are `/apps/web/**`,
`/packages/utils/**`, `/packages/data/**`, `/packages/tokens/**` and the root `package.json` / `package-lock.json`. See
the root `CLAUDE.md` for the services and variables. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` on the service; the database migrations and edge functions deploy separately from `supabase/`, and a site build that calls a new `web_*` function needs that migration pushed first.
