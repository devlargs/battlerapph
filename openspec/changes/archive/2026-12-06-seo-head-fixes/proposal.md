# Proposal

## Why

Checking the rendered HTML turned up five small head/meta problems that hurt search results and link previews (GitHub issue #6): the watch page names itself as canonical, missing pages carry the home page title, battle descriptions repeat the match-up when the emcee order differs from the battle name, Filipino transcripts are labelled English, and the default preview image has no dimensions.

## What Changes

- The watch page (`/battles/<slug>/watch`) names its battle page (`/battles/<slug>`) as canonical.
- Not-found pages get the title "Not found | Battle Rap PH" and are marked `noindex`.
- A battle description leaves out the "(A vs B)" match-up when the battle name already holds the same emcees in any order.
- Transcript text is marked as Filipino (`lang="fil"`) on the battle and watch pages.
- Pages that use the default preview image state its size (1200×630).

## Capabilities

### New Capabilities

### Modified Capabilities
- `seo-and-sitemap`: page metadata gains default image dimensions; new requirements for the watch page canonical, not-found page metadata, battle description match-up and transcript language.

## Impact

- `apps/web/src/lib/seo/battle-seo.ts`, `head-tags.ts` (+ unit tests in `lib/seo`)
- `apps/web/src/routes/_app/battles/$battleId/watch.tsx`, `src/routes/__root.tsx` (not-found component and head)
- `apps/web/src/components/battle-lyrics/BattleLyricsPanel.tsx`, `watch-sidebar/PlainLyricsContent.tsx`
- No data, migration or dependency changes.
