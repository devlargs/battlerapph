# Design

## Context

Rows are virtualized and already use their background and border for selection
(blue), search (yellow) and verse group hover (blue).

## Decisions

- **The line sits in the list's left gutter, outside the row.** Selecting,
  hovering or searching a row then never covers or recolours it, no column moves,
  and it can bridge the gap between rows. It is absolutely positioned, so measured
  row heights do not change.
- **Colours come from Mantine's palette, in a fixed order**: teal, orange, grape,
  lime, pink, cyan. Blue, yellow and red already mean selection, search and delete.
- **The battle's emcees take the first colours, then other speakers in order of
  first appearance in the whole battle.** Hashing the name could give both
  battlers the same colour. Using the whole battle keeps colours equal in both tabs.
- **After six speakers the colours repeat.** The break in the line and the arrow
  still show the division.
- The line is decorative (`aria-hidden`): the speaker is already text in the row.
