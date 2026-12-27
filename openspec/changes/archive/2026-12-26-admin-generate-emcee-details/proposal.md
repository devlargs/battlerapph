# Proposal

## Why

Many emcees have only an alias. Finding their name, descriptions and social
links by hand means the same web searches for each one. A superadmin running
the console locally can let their own Claude subscription do that research.

## What Changes

- Superadmins running the console on their own computer get a **Generate
  Details** button on each row of the Emcees page.
- It runs Claude Code on that computer (Haiku, medium effort, signed in with
  the superadmin's own subscription), which searches the web for the emcee's
  first and last name, short and long description, and Facebook, Instagram,
  Spotify, Twitter/X and YouTube profiles.
- Details with at least 95% confidence and a source are saved to the emcee
  directly. Everything else stays blank.
- Only blank details are filled ("N/A" counts as blank). What an admin already
  entered is never replaced.

Out of scope: accolades, other aliases, hometown, pictures, the Complete
switch, and generating for many emcees with one click.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `emcee-management`: adds generating an emcee's details from the web.

## Impact

- `apps/admin`: a dev-server plugin, an API module, a store, the row button,
  tests, README, `CLAUDE.md` and changelog.
- Local development only; builds contain none of it.
- Needs the Claude Code CLI installed and signed in. No npm dependency,
  environment variable or migration is added.
