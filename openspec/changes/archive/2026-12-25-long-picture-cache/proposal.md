# Proposal

## Why

212 pictures imported from the old system are stored with a one-hour cache lifetime, while new uploads get one year (issue #64). Returning visitors download the same posters again, about 1.1 MB on `/events`, and we pay for that storage egress. Nine of the imported pictures also state a wrong size in their address, which shared links repeat.

## What Changes

- A script in `tools/` gives every picture in the `images` bucket the one-year lifetime.
- The same run reads each picture's real size, moves a picture whose address states another size to a corrected address, and updates the records that use it.
- The `youtube` function (battle thumbnails) and the Mongo import, which still store pictures for one hour, ask for one year too.
- The spec states both rules, so later imports follow them.

Out of scope: pictures on other sites, unused files in the bucket (kept, only given the long lifetime), and picture weight.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `image-storage`: stored pictures are cached for one year, and a size in an address matches the file.

## Impact

- `tools`: one script, a small picture-size reader with tests; no new package or environment variable.
- Hosted data: metadata of 212 files; 9 files renamed with their emcee, event or venue rows (5 events, 2 emcees, 2 venues).
- `supabase`: a one-line change to the `youtube` function, deployed by hand.
- No migration and no app code change.
