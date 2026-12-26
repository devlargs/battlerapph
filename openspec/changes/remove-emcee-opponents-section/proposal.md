# Proposal

## Why

The emcee page lists opponents twice: in the "Opponents" / "Most faced" side section and in the battle history, which already names every opponent. The section adds length without adding information. The search value of those names belongs in the page's description, which today names at most the latest opponent.

## What Changes

- The emcee page no longer has the "Opponents" / "Most faced" section. The battle history is unchanged.
- The emcee page's search and share description names up to 3 of the emcee's most faced opponents.
- The guide for AI assistants (`/llms.txt`) no longer says the page lists most faced opponents.

Out of scope: the emcee page's title, structured data and visible bio, and the mobile app, which never had the section.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `emcee-profiles`: the opponents list and its order are removed.
- `seo-and-sitemap`: the emcee search snippet names opponents.
- `content-images`: the small square pictures no longer include the opponents list.

## Impact

- `apps/web`: emcee page, page snippets and their tests, `/llms.txt`, `CHANGELOG.md`.
- No migration, dependency or environment variable.
