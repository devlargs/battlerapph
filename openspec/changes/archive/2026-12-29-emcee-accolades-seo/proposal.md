# Proposal

## Why

72 emcees have accolades such as "Isabuhay 2016 Champion", and people search for those titles. The emcee page shows them as badges, but its search description never mentions them, and its structured data repeats the badge's emoji as part of the award's name.

## What Changes

- An emcee page's search description names up to 3 accolades, championships first, before the opponents and the record.
- The person's awards in the structured data are written without emoji.
- The guide for AI assistants says emcee pages hold accolades.

Out of scope: the page title, the badges as visitors see them, and how accolades are stored.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `seo-and-sitemap`: accolades in the emcee search description and structured data

## Impact

- `apps/web`: emcee search description, emcee structured data, `/llms.txt` text, tests, `CHANGELOG.md`, `CLAUDE.md`
- No migration, dependency or environment variable; the page already loads the accolades
