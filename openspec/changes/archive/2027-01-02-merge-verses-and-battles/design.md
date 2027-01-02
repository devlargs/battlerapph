# Design

## Context

See proposal.md for the motivation. Both pages render `PageHeader` and `PaginatedTable` over the same `useBattlesQuery` (`src/api/battles.ts`), whose `BattleListParams` already covers every filter and order of both. They differ in their zustand stores (`useBattle`, `useVerse`), columns and row actions.

Constraints:

- Generate Verse must stay behind `import.meta.env.DEV`, so a build drops its code.
- A table's saved widths and hidden columns are keyed by `resizeKey`, or else by its column accessors.
- A table shows all of its columns until an admin hides one (`admin-content-lists`), so a wide table cannot simply start with columns hidden.

## Goals / Non-Goals

**Goals:** one list, one store and one table; no action or filter lost; rows that stay readable.

**Non-Goals:**

- Changing the verse editor, the Judging window or the transcription queue.
- Keeping the search and page number on return from the verse editor; both reset on both pages today.
- The red "Loser" badge on emcees of an undecided battle, which exists today.
- Renaming the `pages/Verses` folder, which still holds the editor.

## Decisions

### One flat list, not tabs

Everything goes in one table. Record and Lyrics tabs over a shared search were considered, but they keep the split this change removes: an admin would still switch views to finish one battle.

### Twelve columns by combining related facts

Name, Date, Type (with a Promo badge only for promos), Event (league below it), Emcees, Verses (status, and a Complete badge), Youtube Views, Youtube Likes, Image, Created, Updated (each a time with the email below it), Actions.

Sortable: Name, Date, Verses, Youtube Views and Updated, through the accessors `name`, `date`, `status`, `youtubeViews` and `updatedAt`. A newly picked column starts ascending and a second click flips it, as on Battles today.

Columns hidden by default were considered. They need a new stored state to tell "never chosen" from "show all", and they contradict the current requirement.

Pass `resizeKey="battles"`, so later column changes do not reset saved widths again.

### Most recently updated first

One default has to win. Creating a battle also sets its update time, so new battles still appear on top, while the newest-created order would bury the draft an admin is working on. The order is stored explicitly (`DEFAULT_BATTLE_SORT`), so the Updated header is marked as sorted and "Clear Filters" can compare against it.

### Filters

| Control | Kind | Query parameter |
| --- | --- | --- |
| All / Complete / Incomplete (header) | segmented, the battle's flag | `isComplete` |
| Verse status | pick several | `statuses` |
| Verses | pick one: Complete, Incomplete | `verseIsComplete` |
| Video | pick one: Has video, No video yet | `hasVideo` / `noVideo` |
| No winner yet | switch | `noWinner` |
| Most Viewed | switch | `sortBy` and `sortOrder` |

`AdvancedFilters` gains a third kind for pick-one dropdowns: a clearable Mantine `Select` with `withinPortal: false`, like the existing `MultiSelect`, because picking in a portal counts as an outside click and closes the panel. Give the kinds an explicit discriminator, since `options` alone no longer tells them apart.

Two mutually exclusive switches for video were considered; one field with one value cannot reach a contradictory state.

### Row actions

The two pages have eight actions between them. Visible: Edit verses (filled), Update (default), and Generate Verse when it applies. It stays outside the menu because it also shows progress in the queue. The "More" menu holds Judging, Publish / Unpublish, Mark verses complete / incomplete, Feature, a divider and Delete in red.

The actions live in `pages/Battles/components/BattleRowActions.tsx`, with the development guard. It reuses `useUpdateBattleFlags`, `useJudging`, `confirmDelete` and `GenerateVerseButton`.

### Look

An in-place redesign: Mantine, the current theme, `PageHeader`, `PaginatedTable` and `compact-xs` row buttons stay, with no new colours or fonts. One filled button per row; red only for Delete. Button and menu labels stay on one line. At narrow widths the toolbar wraps and the table scrolls sideways, as now.

### Redirect, not removal, of `/admin/verses`

The route renders `<Navigate to="/admin/battles" replace />`, so bookmarks work and Back does not loop.

## Risks / Trade-offs

- [Editing an old battle moves it to the top, away from where the admin was] → It already works so on Verses, and sorting by another column keeps rows in place.
- [Judging and Publish are one click further away] → They follow editing, and Edit verses stays one click.
- [Two meanings of "complete"] → The verses' flag is always labelled with "verses".
- [Generate Verse code reaches a build after the move] → The existing `dist` grep is a task.
- [Saved column choices reset] → Once; the changelog says so.

## Migration Plan

Ships with the admin console. Reverting the commit restores both pages; no data changes.
