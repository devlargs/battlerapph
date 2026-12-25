# Proposal

## Why

Emcee portraits and event posters load the full-size original wherever they appear: up to 967 KB for a 26 px picture, 1.96 MB of portraits on `/tournaments` and 2.4 MB of posters on `/events` (issue #59). Only venues have a small copy.

## What Changes

- Emcees get two stored copies: a 160 px square face for small boxes and a card copy (longest side 480 px). Events get a card copy (480 px).
- The admin console stores the copies when a picture is saved; the website uses them and falls back to the original.
- A script in `tools/` makes copies for existing pictures. By default it covers only pictures in our own storage. Pictures hosted on other sites need an explicit option, because copying them is the owner's decision.
- Emcee and venue pages offer the browser both the card copy and the original.
- Only the first emcee face on a battle page loads eagerly.

Out of scope: copying the originals of hotlinked pictures, tournament and league art, and the mobile app.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `content-images`: small copies for emcees and event posters, size choice on emcee and venue pages, fewer eager faces on battle pages.
- `image-storage`: what copies are stored, that filling them in does not count as an edit, and that other sites' pictures are copied only on request.

## Impact

- `supabase`: one migration (three columns, triggers, `web_*` functions).
- `packages/data`, `apps/web`, `apps/admin`, `tools` (needs the `cwebp` program on the machine that runs the script; no new package or environment variable).
- 162 of 181 emcee pictures are on `www.fliptop.com.ph`. Until the owner allows copying them, pages made mostly of those portraits, `/tournaments` included, stay heavy.
