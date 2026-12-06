# Design

## Context

`youtube` edge function's `refresh` action is called by battle pages, claims the battle with a conditional update on `youtube_stats_updated_at` (once per 24 h) and asks YouTube `videos?part=statistics`. The website reads battles through the `web_battle_detail` RPC and builds JSON-LD in `apps/web/src/lib/seo/json-ld.ts` from `BattleSeo`. Admin saves go through `save_battle`, which lists the columns it writes.

## Goals / Non-Goals

**Goals:** a correct, always-present `uploadDate`; `duration` when known; no new secrets or services.

**Non-Goals:** showing publish date or duration in the UI; per-video details for battles with several videos (only the first video is described, as today).

## Decisions

- **Columns**: `battles.youtube_published_at timestamptz` and `battles.youtube_duration_seconds integer`. Seconds rather than the raw ISO string keeps the data usable elsewhere; the web formats ISO 8601 (`PT#H#M#S`).
- **Where fetched**: the existing `refresh` action asks for `part=statistics,snippet,contentDetails` in the same call (still 1 quota unit). Details are written whenever returned, independent of whether counts came back. No admin-side change: a new battle gets details at its first page view.
- **Staleness**: a `before update` trigger on `battles` nulls both columns when `youtube_video_urls[1]` changes. `save_battle` never mentions the columns, so admin edits otherwise keep them.
- **Fallback chain** `publishedAt → event date → created_at`. The issue asks for event-date fallback; `created_at` is added as the last resort so `uploadDate` is never omitted. `web_battle_detail` gains `youtubePublishedAt`, `youtubeDurationSeconds`, `createdAt` (copied function body in a new migration, per the append-only rule).
- **Backfill**: a hand-run tools script (`backfill:video-details`) clears `youtube_stats_updated_at` for battles lacking `youtube_published_at` and calls the public `refresh` for each slug. Uses only the public endpoint, no new auth path.

## Risks / Trade-offs

- [Deleted/private videos return nothing] → fallback chain still yields an `uploadDate`.
- [Backfill spends YouTube quota] → 1 unit per battle, far under the daily 10 000.
