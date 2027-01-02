# Proposal

## Why

The admin console lists the same battles on two pages: Battles for the record (event, emcees, winners, video) and Verses for the lyrics work (status, editing, publishing, judging). Each has its own search, filters and order, so an admin who adds a battle has to find it again on the other page to transcribe it.

## What Changes

- The Battles page takes over everything the Verses page does: verse status, verse completeness, Edit verses, Generate Verse, Judging and Publish / Unpublish.
- **BREAKING** (admins' habits): "Verses" leaves the menu. `/admin/verses` redirects to `/admin/battles`, so bookmarks keep working. The verse editor keeps its address and returns to the Battles page.
- The Battles page opens on the most recently updated battles, as Verses does today, instead of the newest created.
- Related columns are combined, so the merged table has 12 columns instead of 16.
- "Advanced filters" holds the filters of both pages. "Has video" and "No video yet" become one Video dropdown, because both on together could never list anything. Verse completeness becomes a dropdown, named apart from the battle's own All / Complete / Incomplete.
- Each row shows its main actions, and the rest go in a "More" menu.

The public website, the verse editor itself and the database do not change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-management`: the battle list gains the verse columns, filters, default order and row actions, and the former Verses address redirects to it.
- `verse-editing`: the requirements about the separate Verses list are removed.
- `admin-content-lists`: the default-order and views-on-hover examples name the Battles page, and the Advanced filters panel may offer pick-one dropdowns.
- `admin-live-updates`: live changes and presence markers are described for the one list.
- `admin-access`: the sidebar no longer links to Verses.
- `verse-generation`: Generate Verse is offered in the Battles list.

## Impact

- `apps/admin` only: `pages/Battles`, `pages/Verses` (its list, table and list store are removed; the editor, judging and queue stay), `components/PageHeader`, `Router.tsx`, `NavBar.tsx`, and their tests.
- Docs: `apps/admin/CLAUDE.md`, `apps/admin/README.md`, `supabase/CLAUDE.md`, `apps/admin/CHANGELOG.md`.
- No migration, dependency or environment variable: the battle list query already supports every filter and order of both pages.
- Column widths and hidden columns saved for the two old tables reset once.
