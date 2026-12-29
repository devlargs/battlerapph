# Design

## Context

`useHideResults` gives the visitor's choice after hydration. Until then, `data-hide-results` on `<html>` keeps `.result-line` elements invisible, so results stay in the server HTML for search engines without flashing for visitors who hide them. The emcee page uses neither.

## Goals / Non-Goals

**Goals:** no single battle's outcome can be read or worked out from the battle history or the records by format while results are hidden.

**Non-Goals:** hiding career totals, accolades or bios; the mobile app, which has no Hide results setting.

## Decisions

- **Same picture for every row.** A hidden row shows the thumbnail that undecided battles already show, so nothing sets decided battles apart and no new marker is needed.
- **Records by format is replaced by the notice** with the reveal button, above the battle history, so one button covers both.
- **Reveal is kept per emcee** in component state, as on event pages, so opening another emcee hides results again.
- **One shared notice component** for the emcee, event and tournament pages instead of a third copy of the markup.

## Risks / Trade-offs

- An emcee with very few FlipTop battles can still have a result guessed from the career record. The same is true on battle pages today.
