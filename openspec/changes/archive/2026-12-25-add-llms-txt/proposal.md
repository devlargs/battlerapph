# Proposal

## Why

AI assistants that answer questions about Philippine battle rap have no short guide to this site. They must guess which addresses exist, cannot tell that search results and watch mode need a browser, and have no warning that transcripts can be wrong or that some speaker labels are guesses. `/llms.txt` is the proposed convention (llmstxt.org) for giving them that guide.

## What Changes

- New `/llms.txt`: a Markdown text file that says what the archive is, how to read it, how to cite it, and links to its main pages.
- Counts and link lists (leagues, tournaments, most viewed battles and emcees, year and letter pages) come from the archive, so the file does not go stale.
- The file stays reachable in maintenance mode, like `robots.txt` and the sitemaps.

Out of scope: a Markdown copy of each page, an `llms-full.txt` with transcripts (the lyrics belong to their creators), and any change to `robots.txt` or to which crawlers are allowed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `seo-and-sitemap`: adds the guide for AI assistants.
- `maintenance-mode`: `/llms.txt` joins the addresses that keep answering.

## Impact

- `apps/web`: a new route, the text builder with its tests, the maintenance exemption and the smoke test.
- No visual change, database change, dependency or environment variable.
