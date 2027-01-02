# Design

## Context

`prepareSave` in `BattleVersesPage` returns one sentence for any incomplete reference. Rows are virtualized, so a marked row alone can be off screen. A line can also be in the other tab or in a collapsed run.

## Decisions

- **One function says what is missing.** `getMissingTargets(reference)` lists the empty fields. Completeness, chips, field errors and the save message all read it, so they cannot disagree.
- **A problem has a place.** `findSaveProblem` returns the message and the line or verse group. The page hands the place to the workspace through a ref, like `workspaceApplyUiRef`, because the workspace owns the tabs, runs, scrolling and windows.
- **Only Save and Show me jump.** An automatic save runs while the admin types, so moving the screen then would interrupt them.
- **The status follows the edits.** While a save is stopped by a problem, the status looks for it again on each render, so it names the next problem or goes back to "Unsaved changes" once fixed.
- **Red only for what stops a save.** Selected, search and group colours keep their own look; the red edge is drawn inside the row so it shows with all of them.
- **New lines are not marked.** A line just added is always empty; it is only named when a save fails.

## Risks / Trade-offs

- Only the first problem is opened. The message says how many other references are unfinished, and each is marked.
