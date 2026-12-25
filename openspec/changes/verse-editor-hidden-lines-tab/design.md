# Design

## Context

See proposal.md for motivation. The editor list is virtualized. Rows, runs, drag selection, Shift ranges and playback all work on indexes into one `lines` array, while saving, undo and renumbering need the whole battle in order.

## Goals / Non-Goals

**Goals:** one source of truth for lines (the page's `lines`); everything the admin sees or selects comes from the open tab.

**Non-Goals:** storing hidden lines apart, changing the save format, filtering the reference line pickers.

## Decisions

- **Derive the tab's lines, keep `lines` whole.** `tabLines` is `lines` filtered by `hidden`. Row, run, drag, range, search and playback code gets `tabLines`; edits still rebuild `lines`, finding the position by line id. Two stored lists would have to be merged for saving, undo and groups.
- **Line numbers stay the battle's.** They match the verse groups sidebar and the reference pickers, and tell where a hidden line belongs. Numbering per tab would give one line two numbers.
- **The selection only holds lines of the open tab.** Switching clears it, and lines that leave the tab (hide, undo) are filtered out, so bulk actions never touch lines out of sight.
- **Verse groups in Lyrics skip hidden lines when checking for a gap.** The stored range still covers them, as it can today; the site leaves them out. In Hidden lyrics the check uses the whole battle, so a group cannot silently span shown lines.
- **Collapsed runs share one map for both tabs.** A line is in one tab only, so keys cannot clash; pruning looks at both tabs.
- **The tab is not remembered.** The editor opens on Lyrics; only the Lyrics scroll position is kept in the editor cache. Each tab keeps its scroll position while the editor is open.
- **UI:** Mantine `Tabs` with the console's own tokens, above the toolbar because search and Add line depend on the tab. One panel stays mounted, so the virtualizer is not rebuilt.

## Risks / Trade-offs

- [A line hidden by mistake is out of sight] → the count on the tab changes, Ctrl+Z brings it back.
- [Search misses a hidden line] → search covers the open tab; the other tab can be searched the same way.
