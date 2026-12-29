# Design

## Context

The database and `packages/data` return usernames as typed. The capitals come from the website: the `uppercase` class, the `.font-display` and `.label` styles (both set `text-transform: uppercase`), and one `toUpperCase()` in `useAppAuth`.

## Decisions

- Put Tailwind's `normal-case` on the elements that show a username. It sits in the utilities layer, so it wins over `.font-display` and `.label`. Removing only the `uppercase` class would not be enough.
- Keep the display typeface on the user page and on reviews, so the look stays the same apart from the capitals.
- `useAppAuth` returns the name unchanged.

## Risks

- Lowercase letters have descenders the all-caps headings never had; check that long names still wrap without clipping.
