# Proposal

## Why

An emcee's profile shows accolades such as "🥈 Dos Por Dos Squared Finalist",
but the badge is plain text. A visitor who wants to see that tournament has to
go and look for it.

## What Changes

- On the website's emcee profile, an accolade earned in a tournament links to
  that tournament's page.
- An accolade that belongs to no tournament (typed by hand) stays plain text.
- The emcee profile data says which tournament each such accolade belongs to.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `emcee-profiles`: accolade badges earned in a tournament link to its page.

## Impact

- `supabase`: one migration that adds a field to `web_emcee_detail`; nothing is
  removed, so the site already deployed and the mobile app keep working.
- `packages/data`: the emcee detail type.
- `apps/web`: the badges on the emcee profile.
- Not in scope: the mobile app, which has no tournament screen to open.
