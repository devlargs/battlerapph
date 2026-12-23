# Design

## Context

Watch mode already accepts `t` (validated by `lib/watch-search.ts`) and the player starts there, marking the line at `t` as active. But the sidebar only scrolls the active line into view while the video is playing, and the player does not autoplay, so a visitor arriving with `t` sees the top of the transcript.

## Goals / Non-Goals

**Goals:**
- Line results link to watch mode.
- Arriving with `t` puts that line on screen immediately.

**Non-Goals:**
- Plain view: it has no per-line position tracking; a visitor whose saved view is plain still opens in plain view.
- Overriding a saved single-emcee filter: if the line belongs to the other emcee, the usual filter rules apply.
- Changing the battle page's `?t=` behaviour or other links into it.

## Decisions

- **Change `versePath` in `@battlerapph/data`** so the link shape lives with the other search paths and the mobile app gets the same target. Alternative: build the URL in the web component; rejected because it splits the path rules.
- **Pass `initialTimestamp` to the sidebar and scroll once** with an effect guarded by a ref: when synced view is shown, `initialTimestamp > 0` and the line refs exist, scroll the effective active line to the centre (`behavior: "auto"`), then never again. Alternative: scroll whenever paused; rejected because it would fight a visitor scrolling a paused transcript.

- **Keep fractional seconds in `t`** (to the hundredth). Line times are stored as fractional seconds; flooring `t` would make the line before the clicked one active. The YouTube `start` parameter still floors, and the player seeks to the exact time once ready.

## Risks / Trade-offs

- [The line refs are not mounted on the first render] → the effect depends on the effective active index and the content blocks and only marks itself done after it finds the element.
