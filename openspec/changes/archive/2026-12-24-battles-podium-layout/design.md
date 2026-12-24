# Design

## Context

`Battles.tsx` renders the top three with `Headliner` (#1) and `RunnerUp` (#2, #3). Both put `Marker` (rank) and `Views` on opposite ends of a `justify-between` row, and the headliner pins `Provenance` to the bottom with `mt-auto`, which leaves a tall empty gap next to a 16:9 thumbnail.

## Goals / Non-Goals

**Goals:** one reading path per card; rank attached to the image; no information lost.
**Non-Goals:** the rest-of-the-board rows, the search box, data or sorting.

## Decisions

- **Rank badge on the thumbnail.** An accent block (#1) or inverted ink block (#2, #3) at the thumbnail's bottom-left, using the existing `score` face. Matches the mobile ledger rows, which already put the rank on the image.
- **One stack, left aligned.** Order: provenance line (format tag, league / event), title, emcees (#1 only), then a hairline and the view count with a small "views" label. The headliner's column is vertically centred against the image (`lg:self-center`) instead of stretched with `mt-auto`.
- **Runner-ups separated by a top rule.** The pair sits under a single hairline so the podium reads as one block rather than three floating cards.
- Existing tokens and component classes only; no new tokens.

## Risks / Trade-offs

- The rank number is smaller than the old 8xl "1" → still the strongest accent in the section because it is the only filled accent block.
