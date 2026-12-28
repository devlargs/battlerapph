# Proposal

## Why

On a tournament page the champion, the one fact most visitors come for, is the last of five equal cells in small text beside a 28 px picture, and nothing happens when it is clicked. The row of boxed cells and the large correction button below it compete with it.

## What Changes

- The champion gets its own plate under the tournament's name: portrait, "Champion" and the name in display type. The whole plate opens the emcee's profile. In a 2 on 2 tournament each champion has their own plate.
- Format, commenced, dates and status become one quiet line of facts under it, without boxes.
- "Suggest a correction" becomes a quiet text button.
- On phones the champion and the facts use the full page width instead of the column beside the picture.

Unchanged: "Hidden" and "—" stay plain text without a picture, and the bracket's own champion slot. Out of scope: the tournament list, league page and mobile app.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tournament-pages`: the champion in the page's details links to the emcee's profile.

## Impact

- `apps/web`: `TournamentDetail.tsx`, a new champion plate component and a component test. No data, schema or dependency change.
