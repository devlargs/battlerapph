# Design

## Context

"Edit verses modal" in the request is the verse editor page
(`/admin/battles/:id/verses`); there is no such modal.

## Decisions

- **Filled Mantine colours, no new tokens.** Yellow for Update matches the other
  lists. Yellow uses `autoContrast`, because white on it is hard to read. Feature
  is `grape`, so it is not confused with the violet Generate Verse.
- **One line, or wrapped in a resized table.** The buttons stay on one line while
  the table sizes itself. A resized table has fixed widths and clips its cells, and
  widths saved before this change fit three buttons, so there the buttons wrap
  instead of hiding Delete.
- **The row's buttons are a group named after the battle**, which replaces the name
  the More button had for assistive technology.
- **The editor reads `verse_is_complete` with the verses.** A flag change already
  refreshes that query. It does not change the verses' revision, so unsaved edits
  and the next save are not affected.
- **One confirmation** (`useConfirmBattleFlags`) serves the list and the editor.

## Risks

- The Actions column is wider, so the table scrolls sideways more. Columns can be
  hidden or narrowed.
