# Design

## Context

`/battles` reads `web_search_battles(p_query, p_sort, ...)`. A row shows "No video yet" when the hit's `youtubeId` (`battles.youtube_id`) is null. Only `/battles` calls the RPC with `p_sort = 'recent'`; the home page and `llms.txt` use `highest_viewed`, and the emcee page has its own RPC.

## Goals / Non-Goals

**Goals:** the "Most recent" sort lists, pages and counts only battles with a video.

**Non-Goals:** hiding battles without a video anywhere else (most viewed, league pages, event pages, search box, emcee history).

## Decisions

- **Filter in SQL, keyed on `p_sort = 'recent'`.** Adding the condition to the `candidates` CTE keeps `totalHits` and the pages right and needs no new parameter, so the function signature, `@battlerapph/data` and the web app stay as they are. A separate `p_with_video` parameter was considered, but it would change the signature (drop and recreate, grants) for no second caller.
- **"Has a video" means `youtube_id is not null`.** That is the same signal the row uses to show "No video yet", so the sort can never show such a row. A battle whose URL was just changed loses its `youtube_id` until the YouTube refresh fills it again, and it leaves the sort until then. That gap is acceptable.

## Risks / Trade-offs

- [The recent sort's total drops below the most-viewed total] → Expected. The header count comes from `totalHits`, so it stays consistent with the pages.
