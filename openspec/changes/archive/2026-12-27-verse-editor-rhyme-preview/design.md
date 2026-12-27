# Design

## Context

A line's text is a transparent autosizing `Textarea`, which cannot style parts
of its own text. Rhyme tags already store the start and end of each syllable.

## Decisions

- **A layer behind the textarea.** An `aria-hidden` copy of the text with
  invisible letters sits under the field and paints only the marks: a tint and
  a solid underline in the rhyme colour. Typing, selecting, undo and the
  highlight popover keep working on the real field. A content-editable field
  would put all of those at risk. Colouring the letters themselves would mean
  hiding the real text, and the lighter colours read poorly in light mode.
- **Same metrics in one place.** The layer and the field take font, spacing,
  padding and wrapping from the same CSS, so marks stay on their syllables when
  a line wraps.
- **Same overlap rule as the website.** Syllables are drawn by position and one
  that starts inside an earlier one is skipped, so the preview shows what the
  site will show.
- **Stale positions are not drawn.** When the text was edited and a syllable's
  position no longer covers its word, its mark goes away. Such a tag also fails
  to save, so a missing mark is a truthful warning.
- The helper lives in the admin, which does not depend on `@battlerapph/data`.

## Risks

- A wrapping difference between a `div` and a `textarea` would shift the marks;
  checked in a real browser with short, wrapped and long-word lines.
