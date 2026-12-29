# Proposal

## Why

An emcee's profile links to all five of their social networks, but their card on the emcees page shows only Twitter, Instagram and YouTube. Emcees such as Loonie look like they have fewer profiles than they do.

## What Changes

- Emcee cards also show Facebook and Spotify, in the profile's order.
- The links wrap to a second row on narrow cards.
- Both pages take the networks from one list.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `emcee-profiles`: directory cards link to every social network the archive holds

## Impact

- `apps/web`: `Emcees`, `EmceeDetail`, a shared list of networks. The search data already carries all five; no database change. The links keep `nofollow`, so search is unaffected.
