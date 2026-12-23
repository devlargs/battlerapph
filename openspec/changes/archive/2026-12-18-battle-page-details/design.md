# Design

## Context

`web_battle_detail` (last replaced in `20261206000900_bounded_lyric_reads.sql`) already returns `type`, `promo`, `youtubeViews`, `youtubeVideoUrls`, `youtubePublishedAt`, `youtubeDurationSeconds`, `winners`, `updatedAt` and `event.location` (id, name, slug only). It does not return `youtube_likes`, `youtube_stats_updated_at` or the venue's `address` / `province` / `region`. The battle page reads none of the video facts, the venue, the format or the winners, and shows only the first two emcees.

## Goals / Non-Goals

**Goals:** one server-rendered facts panel built from the data the loader already fetches; no extra request.

**Non-Goals:** judging changes, structured-data (JSON-LD) changes, refreshing YouTube counts from the page, team grouping for team battles (the archive stores emcee order, not teams).

## Decisions

- **Extend `web_battle_detail`, not `web_battle_card`.** The card feeds every list; the extra fields are only for the detail page. The new migration copies the current function body and adds `youtubeLikes`, `youtubeStatsUpdatedAt` and a `venue` object (`_id`, `name`, `slug`, `address`, `province`, `region`, or null). `event.location` stays for existing callers.
- **Pure builder in `apps/web/src/lib/battle-facts.ts`.** It takes the `BattleDetail` and returns plain sections and rows (label, text, optional links). The component only renders them, and the builder is unit-tested (missing facts left out, counts formatted, team battles list everyone). Links are typed as route targets (emcee, event, league events, venue, external URL) so the component renders TanStack `Link`s and stays crawlable.
- **Result masking stays in the component.** The builder returns the winners; the component swaps them for "Hidden" using the existing `resultsHidden` state, so the reveal button reveals the facts row too.
- **Formatting helpers.** Add `formatDuration(seconds)` (`m:ss`, or `h:mm:ss` from an hour) and `formatCount(n)` (full number, `en-US` separators) to `@battlerapph/utils`, since the mobile app will show the same facts. Dates reuse `formatShortDate` (Manila time).
- **Placement.** The panel sits in the left column right after the video, before "Head to head", as a bordered definition list matching the existing `section-head` + `rows` styling.

## Risks / Trade-offs

- [Replacing a large SQL function can drop a field] → the new migration starts from the latest body verbatim and the existing `web.mjs` checks keep running; the new check asserts the added fields.
- [Counts date is when they were fetched, not live] → labelled "Counted <date>" so readers know.

## Migration Plan

Apply the migration to the remote project with `supabase db push` before the web build ships; the web code treats the new fields as optional, so an older function only hides those rows.
