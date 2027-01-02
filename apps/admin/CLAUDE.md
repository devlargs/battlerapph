# CLAUDE.md

## What this app is

The Battle Rap PH admin console (`battlerapph-admin`): Vite + React 19 +
Mantine 8 + TanStack Query/Form + zustand. Admins manage emcees, leagues,
locations, events, battles (verses, judging, featured battles), reppins,
techniques, founders, users, feedback, contacts and site settings. It talks to
**Supabase only** (supabase-js against Postgres + RLS, Storage and edge
functions); the NestJS/GraphQL API is gone. The schema, RLS and SQL functions
live in `supabase/supabase/migrations` (see `supabase/CLAUDE.md`).

## Commands

Run from `apps/admin` (or with `-w battlerapph-admin` from the root):

```bash
npm run dev          # Vite dev server
npm run typecheck    # tsc --noEmit
npm run lint         # eslint + stylelint
npm run prettier     # prettier --check (prettier:write to fix)
npm run vitest       # unit tests (jsdom)
npm run test         # typecheck + prettier + lint + vitest + build (what CI runs)
```

## Environment

Copy `.env.example` to `.env`:

- `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` — the Supabase project.
- `WHISPER_CLI_PATH`, `WHISPER_MODEL_PATH` and the other names in
  `.env.example` without a `VITE_` prefix: optional, for Generate Verse (below).
  They go in `.env.local`, are read by `vite.config.mjs` and never reach the
  browser.

The public site renders every page on request, so saves show up there
without any refresh step.

## Data layer

- `src/lib/supabase.ts` is the one client. Never call `fetch` against an API.
- `src/api/<entity>.ts` holds everything that touches the database for one
  entity: camelCase domain types (ids are `id`, never `_id`), row mappers,
  `fetchX` functions and small TanStack Query hooks (`useXQuery`, `useSaveX`,
  `useDeleteX`). Each module exports `xKeys`; mutation hooks invalidate their
  own `xKeys.all`. Components never import `supabase` directly.
- `src/types/database.ts` mirrors the tables by hand (snake_case rows, enums as
  string unions). Update it with every migration the admin reads.
- `src/api/client.ts`: `unwrap` (throw the supabase error), page-based
  `ListParams` / `PageInfo` / `toPageInfo`, `resolveOrder` (chosen column, else
  the searched column, else newest first), `containsPattern` for `ilike`,
  `expectRows` (an update/delete that reached no row means RLS said no — always
  `.select('id')` and check), `invokeFunction` for edge functions.
- Writes that must be atomic go through RPCs: `save_battle` (battles and their
  participants), `save_battle_verses` (after `src/api/verse-normalization.ts`
  ports the API's validation; always send the `versesRevision` the edits
  started from as `expectedRevision`, and keep the revision it returns),
  `save_battle_judging`, `set_league_founders`,
  `set_emcee_links`. `created_by`/`updated_by` and `slug` are set by triggers —
  never send them.
- Pure helpers shared with the website and the future mobile app (YouTube ids and URLs, `m:ss` timestamps, the featured month, battle-format labels and the `BattleType` union, search patterns, paging, text and name formatting) live in `@battlerapph/utils` (`packages/utils`). `src/api/client.ts` re-exports the paging and search ones. Import from the package instead of adding a local copy; keep Mantine-specific bits (badge colours) here.
- Errors: show with `handleApiError` (`src/utils/handleApiError.ts`), which maps
  `battle_*` keys and Postgres codes to sentences.
- Edge functions: `youtube` (`thumbnail`, `stats`) on battle save;
  `admin-users` (`create`, `delete`, `set-password`) for auth users; the
  Users page's Set password modal lets admins reset `user` accounts and
  superadmins any account. A superadmin's own password goes through
  `supabase.auth.updateUser` (`useSetOwnPassword`), because the function
  refuses the caller's own account. Block/Unblock is the `set_user_blocked` RPC
  (`useSetUserBlocked`); `src/lib/supabase.ts` signs a blocked admin out when a
  request comes back `account_blocked`. Role changes are a plain
  `profiles` update (superadmin only, never your own).

## Tables

Every table has columns an admin can resize and hide. List pages get this from
the shared `PaginatedTable` (`src/components/Table`); a hand-written Mantine
`Table` must use `useTableColumns` from `components/Table/tableColumns.tsx`
(spread `tableProps` and `thProps(key)`, render `handle(key, label)` in each
header cell, render `columnsMenu`, and skip headers and cells that are not
`isVisible(key)`), as `FeaturedBattlesSection` does. Widths live in
`localStorage` under `admin:table-widths:<key>` and hidden columns under
`admin:hidden-columns:<key>`; a table stays on automatic layout until its first
resize. Tables with the same column accessors would share both, so give one of
them a `resizeKey`.

## Battles list

`pages/Battles` is the only list of battles; the old Verses page is merged into it
and `/admin/verses` redirects there. `pages/Verses` holds the verse editor, the
Judging window and the transcription queue, not a list. `isCompleteFilter` is the
battle's own flag and `verseIsCompleteFilter` its verses'. Row actions live in
`BattleRowActions.tsx`, all of them as buttons with their own colour: never move them into
a menu. Marking the verses complete is in the verse editor (`VersesCompleteButton`), not here.
An advanced filter is a switch, or a dropdown with `kind: 'multi'` (pick several)
or `kind: 'single'` (options that exclude each other).

## Floating video

Every floating YouTube window is `components/YoutubeFloater/YoutubeFloater`
(header, close, drag-to-dock, resize from the inner bottom corner). Pass the
video as `children`; never build another floating player. Its width is shared
by every page through `videoFloaterSize.ts` and kept in `localStorage` under
`admin:video-player-width`. `PlayingVideo` (in `Layout`, fed by
`store/useVideoPlayer`) is the Battles list player; the verse editor's
`pages/Verses/components/BattleVideo` uses the IFrame API so lines can seek it.

## Tournaments

`pages/Tournaments`: single-elimination brackets (1v1/2v2, 4–32 entrants).
Every match row exists from creation; only opening-round sides are stored
(`tournament_entrants`), a later side is always the winner of the match that
feeds it (`lib/bracket.ts` re-exports the shared rules from
`@battlerapph/utils`, which mirror the SQL `tournament_side_emcees`). Every
match write goes through the `set_tournament_match` RPC (sides, battle and
winner at once), which enforces the rules and locks a match once the next
round has a battle or winner.

The bracket page draws a two-sided bracket like a tournament poster
(`components/BracketBoard`): the first half of every round on the left, the
second half on the right, the Finals in the centre, joined by CSS border
lines. Side 1 of a match is drawn on top and called "Top" in the match form,
side 2 "Bottom"; the form's title names the half, round and match.

## Adding multiple battles

`pages/Battles/components/AddBattlesModal.tsx` (superadmins only; a console
rule, the database lets any admin create battles). The Events list opens the same
window from each row (**Add battles**) with its `eventId` prop, which only picks that
event in the store, so the list kept so far stays. `lib/lineup.ts` is the pure
part: pasted lines to battles, names to emcees, checks, save arguments. A draft
keeps the pasted name and matches it on render, so an emcee added later is
picked up. **Add Emcee** under an unmatched name relies on that: it only saves the
emcee (alias alone), and a name that fits several emcees does not get it. **Add N new emcees** beside Create does the same for every unknown name
(`unknownNames`, deduplicated like the matcher) after a confirmation, one save at a time so a
refused name does not stop the others. Battles are created one by one with `saveBattle`; a refused one stays
in `store/useAddBattles.ts`, which holds the list until reload. A created one leaves
after its animation (`components/LeavingRow`, shared with Add multiple events: `CREATED_ROW_MS`, matched in its CSS), and
saving ends only once all have left, so none is saved twice. **Add from video
playlist** (`PlaylistField.tsx`) reads a playlist through the `youtube` function's `playlist`
action and turns its titles into drafts with `playlistBattles`, by the same rules
as pasted lines. The window decides which row shows the **Main event** switch, so
only one draft can have it.

## Adding multiple events

`pages/Events/components/AddEventsModal.tsx` follows the battles window: superadmins
only, drafts in `store/useAddEvents.ts` until reload, one `saveEvent` per event.
`lib/eventDrafts.ts` is the pure part (pasted lines, dates, checks, save arguments).
Only the league is shared: a draft's `leagueId` stays `null` until picked on its own
row and reads the shared pick on render, so never copy the shared one into the draft.
The location is always the draft's own, because events of one league differ in venue.
Location, date and picture are optional there: events are created not complete, and the
website hides an event until it is complete (the event form asks for a location and date only
when Complete is on). `playlistUrl` is stored as `events.youtube_playlist_url` (canonical
`https://www.youtube.com/playlist?list=…`, `toPlaylistUrl`), and Add multiple battles copies the
picked event's playlist into an empty playlist field.

## Adding a location in place

`LocationSelect` (Events page only) ends its list with an add option: `AsyncSelect`'s
`createOption` appends a sentinel (`CREATE_OPTION_VALUE`) that its filter always keeps and
its `onChange` never forwards. Picking it opens `components/QuickLocationModal` (name from the
typed text, address, province, optional Google Maps link), which saves through `saveLocation`
as not complete with phone and email "N/A", then picks the new location in the field. The
full form stays on the Locations page.

## Live battle updates

`src/api/battleLive.ts`: the Battles and verse editor pages join the
private Realtime channel `admin:battles` (`useBattleLiveUpdates`, one shared
channel). The database broadcasts `battle_changed` (`{ id, op, versesChanged,
byId, byName }`, never lyrics) for every battle change a signed-in user makes;
`realtime.messages` policies let only admins receive or send. Changes from
other admins go through the list cache (`refreshEditedBattle`); presence
(`useBattlePresence`) tracks which battle each admin has open, shown by
`components/BattleLive`. Nothing locks: presence and notices only inform.

## Auth

Supabase Auth email/password (`src/api/auth.ts`). `useAuthSession` (mounted in
`App`) restores the session and keeps `useLoginStore` in step; only profiles
with role `admin`/`superadmin` are let in. That check is UX — RLS is the real
guard. Read the role with `useCurrentUserRole()`.

## Images

`src/lib/images.ts`: pictures are converted to webp in the browser,
uploaded to the public `images` bucket at
`<entity>/<slug>-<timestamp>--w=<width>--h=<height>.<ext>` (the website reads the
size from the address for link previews; `ImageSource` needs `getName`, the
record's name in the form, and uploads nothing while it is empty),
and the row stores the full public URL in `image`. `ImageSource` uploads browsed/pasted files
immediately; a pasted link is downloaded in the browser on save
(`resolveImageColumns`), which fails for sites that block CORS. Old rows may
still hold CloudFront URLs — render whatever URL is there.

Emcees, events and venues also store small copies for the website
(`uploadImageCopies`, sizes in `COPIES`): `card_image` (longest side 480 px,
venues 640 px) and, for emcees, `face_image` (a centred 160 px square). Save
through `imageColumnsWithCopies` (`src/api/images.ts`), which also removes the
files a save replaced; a failed copy never blocks the save.

Avatar suggestions from the website (emcee feedback, field `image`) are
reviewed in `pages/Feedbacks/components/AvatarReview.tsx`. Their content is a
`https://` link or a path in the private `suggestions` bucket
(`src/api/suggestedPictures.ts`: signed URL to show it, copied to `images` on
approve). A link that blocks the download can be replaced by a saved copy.

## Line corrections

The Feedback list reads the view `feedback_inbox`: one user's line corrections of
one battle with the same status are one row, whose `items` are the corrections
(any other feedback has itself as its only item). Act on `items`, never on the
row's `id`, which is only the newest item's. `LineCorrectionsReview.tsx` loads a
review with one call (`admin_line_corrections`) and saves every decision with one
(`review_line_corrections`, all or nothing); `lib/correctionDiff.ts` is the pure
part (word diff, corrected lines and the collapsed runs between them). An approval
always sends the text the admin read, and a text that changed after a refused save
goes back to Later.

## Bulk review

Pending rows of the Feedback list can be picked (the header checkbox picks every
pending row on the page; changing page, filter, sort or size clears the pick).
`BulkReviewBar` then offers Accept/Reject, and `BulkReviewModal` lists every picked
row with what it does before anything is sent. `lib/bulkReview.ts` does the work in
as few requests as it can: a reject is one `setPendingFeedbackStatus` for every item;
an accept marks every `note` kind in one request, sends each battle's line
corrections as one `review_line_corrections`, and runs `acceptFeedback` once per
record change. Rows are independent: a refused one stays pending and picked, and the
window lists why. Venue corrections are looked up when the window opens, and a row
whose lookup fails is left out.

## Facts corrections

`CorrectionReview.tsx` shows a fan's free-text correction (`<Fact>: <text>`) next to
the record. Approving changes only the feedback, except for an event's date and venue:
`correctedEventDate` (`src/utils/eventDate.ts`) reads the one clear date in the text,
and `acceptFeedback` saves it on the event before it marks the feedback approved.
`fetchVenueCorrection` (`src/api/venueCorrections.ts`) matches `Venue: <name>` of an
event or battle correction with exactly one venue by name; the venue is saved on the
event (the battle's event for a battle). Pass its result as `venue` to `acceptSummary`
and `acceptFeedback`, so what is applied is what the admin confirmed.

## Verse editor

`pages/Verses/lib/battle-verses-editor-cache.ts` keeps unsaved editor state
in memory until reload. It is written only after a real edit and tagged with
the revision the edits started from; `takeBattleVersesEditorCache` drops it
when the server's revision has moved on, so an outdated copy is never shown.

An edit in a line's own row (`onLineEdit`) saves the whole editor one second later, or
when the page is left; other edits wait for **Save** or for the next line edit.
Both go through `queueSave` in `BattleVersesPage.tsx`: one save at a time, each
reading the newest state and revision when it starts. The page loads nothing while a
save of that battle runs (`useIsSavingBattleVerses`). Lines get their `uid` when they
enter the editor (`withLineUids`): pass new lines through the page's `onLinesChange`,
because the save's fallback goes by line number and is wrong after an insert.

A line's or verse group's round is a number; Intro, Judging and Results are
reserved numbers from `@battlerapph/utils` (`round.ts`), so the lists sort into
the running order. `lib/verse-rounds.ts` builds the round list.

The line selection follows the playing video (`hooks/usePlaybackFollow.ts`).
`useYoutubePlayer` reports the time to subscribers, not through state, so the
editor renders only when the line changes. The selection is the video's while
it is empty or exactly the line the video ticked last; code that changes the
selection or renumbers lines must keep that hook informed (`adoptSelection`,
`remapFollowedLine`).
`hooks/usePlayingLine.ts` tells each row whether the video plays it, by timestamp,
for the play/pause button. Play always starts at the line's time, never mid-line.

Each line is its own textarea, so a text highlight cannot span lines.
Its rhyme colours are painted by a layer behind the textarea
(`LineTextHighlightField`); style the text only through the shared `.text` class,
or the two wrap differently and the marks slip off their syllables.

An emcee is referenced once per battle: the highlight reference form refuses a second one
(`findSameEmceeReference`). Saving does not check it, because older battles have repeats and
a refused save would stop every edit there.

Verse groups of other battles are found and named from one light read of every group
(`useVerseGroupNamesQuery`, newest 1,000; past that, move the search into the database).
The open battle's own groups always come from the editor, which may be ahead of what is
saved. Show a referenced group through `useVerseGroupNameOf`, never its id.

What stops a save is found in `lib/save-problem.ts`, always with the line or verse group it
is in. **Save** and the status's **Show me** go there through `showProblemRef`; an automatic
save never moves the editor. What a reference still needs comes only from `getMissingTargets`:
the red row, chips, field errors and the message all read it.

**Highlight multis** makes a text highlight open `components/MultiForm` instead
of the reference form (the line's rhyme window uses the same form).
`lib/multis.ts` (pure) splits the text into syllables, guesses each one's vowel
and colours the multi: it is compared with the battle's other multis from the
last syllable back, by sound (E = I, O = U), and the rhyming end takes their
colours. The vowel is stored as `sound` on the syllable; tags from before that
have none and are read by their spelling, so never assume it is set.
`readSyllables` is the one function that turns text into syllables and sounds: entries of
the **Multi Sounds** page (`multi_sounds`, `src/api/multiSounds.ts`, loaded once by
`context/MultiSoundsContext`) come first, longest first, and the spelling only for the rest.
Fix a wrongly read word with an entry, not with a spelling rule: a rule for English breaks
Tagalog words. `toPhraseKey` mirrors the generated column `multi_sounds.phrase_key`; change
both together. Saved multis never follow an entry.

**Draft multis.** `hooks/useDraftMultis.ts` looks for multis in the whole battle when the
editor opens and after each successful save. Lines decided on in this visit stay away until
they change (**Find multis** offers them again, and on a selection reviews only those
lines). Drafts live in that hook only: never put one in `rhymeTags`, because the website shows every rhyme tag. They
become tags in `handleApproveMultis`, after an admin approved them in `ReviewMultisModal`.
Only the Save button opens the review, and only when a line changed since loading has a
draft; an automatic save just updates the count. **Review multis** always opens it.
Most matches of vowels are coincidence, so a draft says "rhymes with" (and starts ticked) only
when `getCertainty` is at least 95% sure; the rest says "may rhyme with". The weights were
measured on real lyrics: measure again before changing them (openspec change
trust-rhymes-with, design.md).
`ReviewMultisList` draws one row per line. Its rows are memoised and share one tooltip,
because a battle can have over 500 drafts: keep their props stable. Its Approve button saves
one multi with its partners through the automatic save (`approveDrafts`). Do not search again
while the review is open: with the new tags a search changes the drafts around them.
`lib/find-multis.ts` (pure) holds the matching rule: any part of a line can rhyme with
another part of it or of a line at most `DRAFT_LINE_DISTANCE` away. Where both parts end a
phrase, `SHORTEST_DRAFT` syllables are enough; elsewhere it takes
`SHORTEST_DRAFT_INSIDE_PHRASE` with all three sounds, because shorter ones are mostly chance.
Where two lines in a row rhyme at the end, `addPossibleMultis` also takes three syllables
before it at about the same place, even inside a word. Those are **possible multis**: about
as common between unrelated lines, so they start unticked and are placed and coloured after
the others. Overlapping ones are joined, and each syllable's `group` says what it rhymes with
(one group, one colour). How all this was measured is in the archived openspec changes
`find-multis-anywhere-in-line` and `find-multis-before-rhyming-ends`, `design.md`; measure
again before changing a length. A line can have several drafts, so match
drafts by line and place, never by line alone.

A save first puts multis back on their syllables when their line's text changed
(`fitRhymeTags`) and drops those whose syllables are gone.

`hooks/useBlocksSyncDragSelect.ts` turns a drag that reaches another line into a
line selection, by line index (rows are virtualized), and scrolls at the list's
edges. It listens in the capture phase because rows stop the mouse press.

Consecutive lines by one speaker can be collapsed (`lib/speaker-runs.ts`), so a
list row is not always a line: the virtualizer works in row indexes, everything
else in line indexes (`getRowIndexOfLine`). A collapsed run is its first and
last line id and expands when an edit changes it. To go to a line, use
`setPendingReveal`, which expands its run first; code that renumbers lines must
call `remapCollapsedRuns`. **Collapse all** (`setEveryRunCollapsed`) covers the
open tab only.

A hidden line (`hidden` on the line) is kept off the site and listed in its own
**Hidden lyrics** tab. `tabLines` is the open tab's lines: rows, runs, the
selection, dragging, search and playback work on it and on its indexes. `lines`
is always the whole battle: edits rebuild it, and line numbers and verse group
ranges come from it, so find a line there by id. Code that rebuilds a line field
by field must carry the flag, or saving shows the line again.

## Judging

A judge's comment comes from the transcript. **Move to judging** in the verse
editor sets the selected lines to `JUDGING_ROUND` with one speaker: a real name
they already share, else the next "Judge N". The speaker is what tells the judges
apart, so nothing extra is stored. A line counts as moved when its round is Judging,
whichever control set it: `JudgingMark` shows it on the rows and, when the whole selection
is there, replaces the button (`getJudgingMove`); **Make one judge** is the same move,
offered only when it would change a speaker. `lib/judging-lines.ts` (pure) does the move,
turns the saved lines into comments and recognises those a saved judge already
has by their text. `lib/judging-cards.ts` loads the Judging window's cards; a
transcript card nobody changed (`isLeftOut`) is not saved and comes back next
time. Comments are plain text, because the website prints them as text.
`VOTES_PER_JUDGE` mirrors the winners per battle type in `save_battle_judging`.

## Generate Verse (local dev only)

Superadmins get a **Generate Verse** button on Empty battles in the Battles
list, only when the console runs from `npm run admin`; it is disabled while the
battle has no `youtubeId`. Nothing hosted can run
yt-dlp, ffmpeg or whisper.cpp, so the Vite dev server does it:
`dev/generate-verse-plugin.mjs` (`apply: 'serve'`) adds
`POST /__dev/generate-verse`, which downloads the battle's YouTube audio,
runs `whisper-cli` and streams NDJSON steps ending in the transcript segments.
It saves nothing, runs one job at a time (409 otherwise), refuses requests from
another origin and kills its tools when the request closes. The setup is in
`README.md`.

The browser does the rest. `src/api/generateVerse.ts` (with
`generateEmcee.ts`, the only modules that call `fetch` themselves) re-reads the battle, refuses one that has lines or no
video, turns the segments into lines with `src/lib/generatedVerse.ts` (pure:
cleaning, repeated lines, bar splitting, speaker "Unassigned", no round) and
saves them with `saveBattleVerses` and the revision read at the start, so a
battle that got lines meanwhile fails the stale check.

Battles go through a queue, `pages/Verses/store/useTranscriptionQueue.ts`.
`localStorage` holds it and the store mirrors it: change it only through that
module's functions, which re-read the stored list first, because other tabs
change it too. The tab holding the Web Lock does the work, one battle at a
time, and aborts when its entry leaves the list. A service that is gone or busy
(`TranscriptionUnavailableError`) is tried again; any other error marks the
battle failed and the next one starts. `YoutubeBlockedError` (stage `blocked`,
recognised by `isYoutubeBlock` in the plugin: YouTube's bot check or a rate
limit) pauses the whole queue instead: the battle goes back to waiting and the
stored `pause` holds every download for 15, 30, then 60 minutes. `components/TranscriptionQueue.tsx`
runs it and is mounted once, in `Layout`; its look (floating button, panel, rows)
is `src/components/FloatingQueue`, shared with Generate Details. On macOS
the plugin runs `caffeinate` during a job, for 2 minutes after it (the next battle
starts seconds later) and for 65 minutes after a block, so the Mac does not
idle-sleep. The display may still turn off; that does not stop the queue.

**Generate verse range** (`components/GenerateVerseRange.tsx`, in the verse
editor) sends `start` and `end` to the same endpoint, which cuts the audio and
answers with times in the whole video. A range waits its turn in the plugin
instead of getting a 409. `store/useVerseRanges.ts` keeps one job per battle in
memory; when it is done, its lines replace those in the range in the open editor
as one edit (`replaceLinesInRange`, undo label `lines.range`), which also trims
verse groups (`removeLinesFromVerseGroups`). They are never saved by the job.

Keep `-mc 0` on `whisper-cli`: with its own text as context, one repeated line
can go on until the video ends, and the cleaning then merges the repeats, so the
draft just looks short. `findVerseGaps` reports a minute or more without a line,
whatever the cause. It also makes whisper.cpp ignore `--prompt` without a warning. A
prompt with the emcees' names was measured and made more words wrong (openspec change
`transcription-emcee-names`, `design.md`).

`src/lib/emceeNames.ts` (pure) then puts the names of the battle's own emcees right in the
generated lines, only where the sound is the same (`soundKey`), never by near spelling.

Measure before and after any change to the transcription: `dev/score-transcription.mjs`
(usage at its top) transcribes finished battles with the same arguments and line code and
counts wrong words and names against their corrected lines. Add a battle to its list when
its lines are finished, with only the rounds that are. The references began as Whisper
drafts of the present setup, so they favour it somewhat.

The buttons, the queue and that code exist only behind `import.meta.env.DEV`
in `BattleRowActions.tsx`, `BlocksSyncEditorWorkspace.tsx` and `Layout.tsx`, so a build drops them. Keep it that way:
after a change here, `npm run build` and check that
`grep -rE "generate-verse|transcription-queue|Generate verse range" dist` finds
nothing. Do not pass `-nt` to `whisper-cli`; it breaks the line times.

## Generate Details (local dev only)

The same pattern for emcees: superadmins get **Generate Details** in
`EmceesTable`, behind `import.meta.env.DEV`. `dev/generate-emcee-plugin.mjs`
adds `POST /__dev/generate-emcee`, which runs the `claude` CLI once (`haiku`,
medium effort, `--restricted` with only WebSearch and WebFetch, JSON schema
output) in an empty temp folder. It removes `ANTHROPIC_API_KEY` and the like
from the environment so the run stays on the signed-in subscription. Keep both:
web pages are untrusted input. It answers in NDJSON: each search and page Claude
opens (read from `--output-format stream-json`), then the details or an error.

`src/lib/generatedEmcee.ts` (pure) decides what is saved: 95% confidence, a
source, a real profile link, and only blank or "N/A" fields.
`src/api/generateEmcee.ts` re-reads the emcee after the search and saves with
`saveEmcee`. `pages/Emcees/store/useDetailsQueue.ts` runs emcees one at a time
and follows the same rules as the transcription queue: change the stored list only
through its functions, one tab works at a time, and a service that is gone or busy
(`SearchUnavailableError`) is tried again. `components/DetailsQueue.tsx` shows it,
next to the transcription queue's button in `Layout`'s `FloatingQueueDock`; only
one of the two panels is open at a time (`useFloatingQueue`).
After a change, `npm run build` and check that
`grep -rE "generate-emcee|Generate Details|emcee-details-queue" dist` finds nothing.

## Hosting and security headers

Railway builds `Dockerfile` from the repo root (so the root lockfile and
`packages/utils` are included): a Node 22 stage runs `npm ci -w
battlerapph-admin` and `npm run build -w battlerapph-admin` with the
`VITE_SUPABASE_*` build args, then a Caddy stage serves `dist` from `/srv`
using `Caddyfile` (health route, compression, SPA fallback to `index.html`,
listening on `$PORT`) plus the security headers:
CSP (`script-src 'self'` plus YouTube, `frame-ancestors 'none'`;
`connect-src` allows any https origin because pasted image links are
downloaded in the browser), HSTS, `nosniff`, `Referrer-Policy`,
`X-Frame-Options` and `Permissions-Policy`. A new third-party script or frame
host has to be added to its CSP. Check a change with `docker build -f apps/admin/Dockerfile .` from the repo
root and running the image, or `caddy validate --config apps/admin/Caddyfile`.

## Tests

Vitest + Testing Library. `src/test-utils` mocks `@/lib/supabase`; mock the
`@/api/*` module a component uses rather than the network.
