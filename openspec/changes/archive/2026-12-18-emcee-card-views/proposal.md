# Proposal

## Why

The emcees directory can now be sorted by "Most viewed", but the cards never show the number the sort uses, so visitors can't see why one emcee ranks above another. The grid also packs the cards edge to edge on hairline gaps, which reads cramped next to the rest of the site.

## What Changes

- Each card on `/emcees` shows the emcee's total battle views (every battle, a battle uploaded in parts counted once with all its parts' views), the same total the profile shows.
- `web_search_emcees` returns `totalViews` on every hit, for every sort.
- The card grid gets real gutters between cards and roomier card padding.

## Capabilities

### New Capabilities

### Modified Capabilities
- `emcee-profiles`: directory cards show the emcee's total views.

## Impact

- New migration replacing `public.web_search_emcees`, plus a migration check.
- `packages/data`: `EmceeHit.totalViews`.
- `apps/web/src/components/Emcees.tsx`: card layout and views line.
