# Proposal

## Why

Three venue pages (Yam's Pool, Chef Bok's Kitchen and KTV Bar, Meg'z Crib Bar and Grill) show a black box reading "Google Maps Platform rejected your request. Invalid request. Invalid 'pb' parameter." under "On the map". Their stored embed addresses were cut off at the apostrophe in the venue's name when the admin pasted Google's `<iframe>` snippet, so Google answers 400 and the frame shows its error instead of a map.

## What Changes

- An embed address whose map description (`pb`) is cut short or malformed is no longer treated as an embed address: the venue page does not frame it, so no error box is shown. The "Open in Google Maps" link stays when the place can still be read from the address.
- The check is made from the address itself (the `pb` field counts), with no request to Google, so the server HTML already leaves the frame out and nothing shifts after load.
- The admin console refuses a malformed embed address with its own message, and no longer cuts a pasted snippet's address at an apostrophe.

## Capabilities

### New Capabilities

### Modified Capabilities
- `venue-pages`: a map embed address Google would reject is not framed.
- `shared-utils`: a cut-off or malformed embed address is not an embed address, yet its place link is still read.
- `catalog-management`: a pasted snippet keeps its whole address, apostrophes included; a malformed embed address is refused.

## Impact

- `packages/utils/src/maps.ts` (+ tests)
- `apps/web/src/lib/venue-map.ts`, tests whose fixtures used malformed embed addresses
- `apps/admin/src/utils/extractGoogleEmbedUrl.ts`, `validateMapUrl.ts` (+ tests)
- Data: the three stored addresses stay as they are (they cannot be rebuilt); an admin re-pastes them.
