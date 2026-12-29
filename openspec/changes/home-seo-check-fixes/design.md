# Design

## Context

`DEFAULT_TITLE` is the home and fallback title; `manifest.json` repeats it. `Home.tsx` draws every preview name as an `h3`.

## Decisions

- **Title.** Keeping both "Battle Rap PH" and "Battle Rap Philippines" with "Lyrics", "FlipTop" and a word for other leagues does not fit under 60 characters, and repeats "Battle Rap". "Battle Rap PH (Philippines)" keeps the brand first and every word of both searches.
- **Text.** Static text in its own component, not in the loader, so the embedded data stays under its 35 KB limit. It states only what the site does and uses no numbers that go out of date.
- **Place.** After the venues, before the search prompt: returning visitors still get the featured battle and lists first.
- **Look.** The existing section head, type and rules; two columns from `md`, one below. No cards, icons or motion.
- **Headings.** Only emcee, event and venue names are demoted. Battle names are what people search for.

## Risks

- A checker may still count under 800 words, since each counts differently. Useful text matters more than the number, so nothing is padded to reach it.
