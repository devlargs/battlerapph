# Proposal

## Why

Team battles (2v2, 3v3, 5v5) and Royal Rumble store no sides: a battle's emcees are kept in alphabetical order, not by team. The battle page and the battle cards still treat the first two emcees as the matchup. So "Loonie/Abra vs Tipsy D/Third D" shows teammates Abra and Loonie against each other in the heading, Head to head, community vote and scorecard. Until sides are recorded, the site must not invent a pairing.

## What Changes

- Battle page heading and transcript title: "A vs B" only when the battle has exactly two emcees, otherwise the battle name. The spec already says this for the heading; the code doesn't follow it.
- Head to head: shown as "A vs B" only for exactly two emcees. Otherwise an "Emcees" section shows every emcee's card with no "vs".
- Community vote and the "Your scorecard" corner picks and verdict: only for battles with exactly two emcees.
- Home and event battle cards: the matchup line reads "A vs B" for two emcees, otherwise lists every emcee separated by " · ".
- SEO description: adds the "(A vs B)" match-up only for exactly two emcees.
- Out of scope: recording team sides in the database and admin (a later change).

## Capabilities

### New Capabilities

### Modified Capabilities
- `battle-detail`: the heading, emcee cards, community vote and scorecard depend on the battle having exactly two emcees.
- `home-page`: the matchup on battle cards for battles that don't have exactly two emcees.
- `event-pages`: the matchup on battle cards for battles that don't have exactly two emcees.
- `seo-and-sitemap`: the description match-up applies only to two-emcee battles.

## Impact

- `apps/web/src/components/BattleDetail.tsx`, `apps/web/src/components/EventDetail.tsx`, `apps/web/src/lib/seo/battle-seo.ts`
- `packages/data/src/queries/home.ts` (`homeEmceeMatchup`, also used by the mobile app)
- No database or API change.
