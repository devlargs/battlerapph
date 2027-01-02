# Design

## Context

The reference kinds (`highlight-verse-group`, `line-verse-group`, `verse-group-parody`), their storage and the link data from `web_battle_detail` (battle, name, start time) already exist. Only the picker and the click are missing.

## Decisions

- **The picker loads the groups once and filters in the browser.** Groups are written by hand and there are very few. One read of names (newest 1,000) lets a search mix the group's name, emcee and battle, which PostgREST cannot do in one filter. A search function in the database is the next step if the list outgrows that.
- **The open battle's groups come from the editor,** not the read, so unsaved and deleted groups are right.
- **Same tab, not a new one.** Browsers only let a page start a video with sound after a click in that page. Moving within the site keeps that permission; a new tab does not. Ctrl/Cmd/middle click still opens a new tab as the browser does.
- **"Play on arrival" travels in the history state, not the address,** so a copied link never starts a video by itself.
- **The left battle's history entry gets the current time (`t`),** so Back returns to the same moment through the existing start time rule.
- **The player view is keyed by battle,** because both battles use the same route and the lyrics, scroll and time of the first must not leak into the second.

## Risks / Trade-offs

- A browser may still refuse to start the video (some phones). The video then waits at the group's start with its play button.
