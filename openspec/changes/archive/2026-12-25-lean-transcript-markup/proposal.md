# Proposal

## Why

Battle and watch pages spend about 1.9 KB of HTML on every transcript line
(issue #33): `/battles/damsa-vs-towpher` is 805 KB for 394 lines, the 818-line
battle 1.59 MB, and its watch page 1.21 MB. Each line repeats long utility
class strings, and every line carries its own "Suggest correction" button (and,
in watch mode, an "Annotate" button) with an inline SVG icon. A DOM that large
slows first render and every tap on the mid-range phones most of our visitors
use.

## What Changes

- Transcript lines on the battle page and in watch mode (synced and plain
  view) use short shared style classes instead of repeating long class strings.
- The per-line "Suggest correction" control on the battle page, and the
  per-line "Annotate" and "Suggest correction" controls in watch mode, are
  rendered once and shown on the line the visitor is pointing at, has
  keyboard focus on, or has selected (in watch mode also the line being
  annotated or corrected, and otherwise the line now playing). They are no
  longer rendered once per line in the page's HTML.
- Kept as is: line text, `id="line-…"` anchors and their links, the `lang="fil"`
  wrapper, round and speaker headings, click-to-seek, `#line-…` highlighting.
- No new dependency or environment variable.

## Capabilities

### New Capabilities

### Modified Capabilities
- `lyric-corrections`: the correction control is offered on the line in reach
  (hovered, focused, selected) rather than drawn on every line.
- `battle-detail`: the transcript stays within an HTML size budget.
- `battle-watch-mode`: line actions follow the line in reach; the synced and
  plain views stay within an HTML size budget.

## Impact

- `apps/web/src/components/battle-lyrics/BattleLyricsPanel.tsx`
- `apps/web/src/components/watch-sidebar/` (`LyricLineRow`, `LyricsSidebar`,
  `PlainLyricsContent`, `LineCorrectionButton`)
- `apps/web/src/styles.css` (`@layer components`) and
  `apps/web/src/styles/watch-sidebar.css`
- A pure helper in `apps/web/src/lib/` that picks the line the actions sit on,
  with tests.
