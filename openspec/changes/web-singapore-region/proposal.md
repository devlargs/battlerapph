# Proposal

## Why

The production website runs in San Francisco while its visitors are in the Philippines and its database is in Sydney, so even a cached page takes about 220 ms to first byte from a nearby edge (issue #55). Slow first bytes delay FCP and LCP on every page.

## What Changes

- The production `web` service moves from `sfo` to Railway's Southeast Asia (Singapore) region, where `web-staging` already runs.
- The Railway table in the root `CLAUDE.md` records each service's region.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `page-loading`: a new requirement that the site is served from near its audience.

## Impact

- One Railway service setting. No code, data, dependency or environment variable change, and no visual change.
