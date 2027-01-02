# Proposal

## Why

Archive content reaches the sitemap and `/llms.txt` by itself, but the text pages' dates, the guide's advice and the entries for new pages are kept by hand. The rule to change a text page's date with its text was already written down and was still missed: the About text and the contact email in the Terms both changed on 2026-12-29 while their dates stayed behind. Search engines ignore last-modified dates they find to be wrong.

## What Changes

- A test fails when the words of a text page change without a new date.
- A test fails when a page of the website is neither in the sitemap and the guide nor on a list of pages left out on purpose, with the reason.
- The rules for keeping both files current sit in one table in `apps/web/CLAUDE.md`.
- The About and Terms dates are corrected to 2026-12-29.

Out of scope: checking that the guide's advice is still true (a person or assistant has to judge that, so it stays a written rule), and the sitemap dates of emcees and events when a battle is added.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `seo-and-sitemap`: text page dates follow their text, and every public page is listed or left out on purpose.

## Impact

- `apps/web`: two tests, two dates, `CLAUDE.md` and the changelog.
- No database change, dependency or environment variable.
