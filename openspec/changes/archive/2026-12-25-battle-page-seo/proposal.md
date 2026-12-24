# Proposal

## Why

Issue #40: battle pages are the ones the site most wants ranked and shared. Their titles do not lead with the search ("damsa vs towpher lyrics") and repeat for rematches, "MC 09" placeholders fill the page outline, most videos have no clips, the share image is small with black bars, the structured data credits us with the league's video, and the page does not link the emcees' other battles.

## What Changes

- Title: `<battle> Lyrics | <league> <event> (<year>)`, at most 65 characters. When that does not fit it is shortened to the event or the league; the year stays.
- Transcript speakers nobody has identified share one label, "Host / others", which is not a heading. Only rounds and the battle's emcees are headings. Two battles whose placeholder is plainly one of the emcees (Shehyee vs Sinio, BLKD vs Tipsy D) are corrected in the data, and in 349 more an emcee was taken for the host because of the placeholder's number; the mapping no longer does that.
- Clips: named after the match-up ("Round 1: Damsa vs Towpher"). A transcript without round markers gets a clip per emcee verse ("Verse 1: …"). Every video also says how to open it at any second.
- Share image: YouTube's 1280×720 picture when the video has one, else the 480×360 one, always with its size. The refresh records which videos have it.
- Video data: the league is publisher and creator, the event is where it was recorded, and several thumbnail sizes are listed.
- "More from <emcee>": each emcee's most viewed other battles, in the served page.
- Breadcrumbs through the event, on the page and in the data.
- A battle with no transcript is `noindex, follow` and left out of the sitemap until it has one. No battle is in that state on 2026-12-25.

Already fixed: page size (#32, #33), league spelling (#37), image markup (#34). Out of scope: putting the YouTube player in the server's HTML, which waits for Search Console's Video indexing report (#36); checking which emcee is behind each placeholder in the 995 battles that carry only those; the watch page's speaker labels.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `seo-and-sitemap`: battle title, clips, video credits, share image, breadcrumbs, and battles without a transcript.
- `battle-detail`: breadcrumb, speaker labels and "More from <emcee>".
- `youtube-integration`: the refresh records whether the large thumbnail exists.
- `content-images`: which thumbnail share images and structured data use.

## Impact

- `supabase`: one migration (column, `web_battle_detail`, new `web_battle_emcee_battles`, `web_sitemap_rows`, two speaker corrections) with checks, the `youtube` function, and a one-time fill of the new column.
- `packages/data`, `packages/utils`: types, query, transcript outline, thumbnail helper. The mobile app does not use the outline.
- `apps/web`: battle route, SEO helpers, battle page and transcript panel.
- No new dependency or environment variable. The migration goes out before the website build.
