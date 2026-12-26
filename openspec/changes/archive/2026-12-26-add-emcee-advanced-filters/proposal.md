# Proposal

## Why

Many emcee records have no real name (276 of 456) or no social links (324 of 456). Admins have no way to list them, so they page through the whole table to find what to fill in.

## What Changes

- The Advanced filters panel on the admin Emcees page gets two more switches:
  - **No First/Last Name**: emcees missing a first name, a last name or both.
  - **No Socials**: emcees with none of the five links the emcee form has (Facebook, Instagram, Spotify, Twitter/X, YouTube).
- Both combine with each other and with the search, the Complete filter, "Most battles" and "No picture".

An emcee with only one of the two names is listed, since a name is still missing. An emcee with at least one social link is not listed under "No Socials".

Out of scope: a filter per social network.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `emcee-management`: adds "No first or last name filter" and "No socials filter".

## Impact

- `apps/admin`: the emcee list query, the Emcees page, its store and table, tests, `CHANGELOG.md`.
- No migration, dependency or environment variable.
