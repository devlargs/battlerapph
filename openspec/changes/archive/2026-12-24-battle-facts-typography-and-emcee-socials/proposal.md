# Proposal

## Why

The battle page reads as scattered: every value in the "Battle facts" panel
(emcee names, event and venue links, addresses, dates) is set in the
monospace data face, beside sans labels and condensed display headings, so
one table mixes three typefaces. On the emcee profile, Facebook and Spotify
links are never shown even though the archive holds them (Facebook for 112
emcees, Spotify for 2); only Twitter, Instagram and YouTube render.

## What Changes

- Battle facts values use the page's reading face. Numbers (counts, dates,
  length) keep aligned, tabular figures without switching to monospace.
- The record under each tale-of-the-tape card shows its label and win rate
  with room to breathe instead of two cramped tiny lines.
- The battle header date uses the reading face, matching the facts panel.
- The emcee profile shows every social link the archive holds: Facebook,
  Instagram, Twitter, YouTube and Spotify, each opening in a new tab.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `emcee-profiles`: the profile names the social networks it links to.
- `battle-detail`: the facts panel sets its values in the reading face with
  tabular figures.

## Impact

`apps/web/src/components/BattleFacts.tsx`, `BattleDetail.tsx`,
`EmceeDetail.tsx`, web changelog. No data, migration or dependency changes.
