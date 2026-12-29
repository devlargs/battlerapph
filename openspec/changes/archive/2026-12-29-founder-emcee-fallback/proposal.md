# Proposal

## Why

A founder linked to an emcee shows only the details typed on the founder record. M Zhayt of Motus is linked to an emcee with a real name, Facebook, Instagram and YouTube, yet the league page shows only the alias and picture. Admins should not have to type the same details twice.

## What Changes

- A founder linked to an emcee shows the emcee's first name, last name, Facebook, Instagram and Twitter/X wherever the founder's own is empty. A detail filled in on the founder still wins.
- The emcee's YouTube and Spotify links, which a founder record has no field for, are shown with the founder's links.
- The league's structured data carries the same details.

Out of scope: copying emcee details into the founder record, new founder fields in the admin, and falling back on the emcee's description.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `league-pages`: a linked founder's empty details come from the emcee, on the page and in structured data

## Impact

- `supabase`: one migration replacing `web_league_detail`, and a check
- `packages/data`: two more fields on the league founder type
- `apps/web`: founder links on the league page and its structured data
