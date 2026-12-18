# Design

## Context

`feedbacks` (`created_by uuid → profiles`, `status feedback_status`) and `line_annotations` (`created_by uuid → profiles`, cascade on delete) hold everything needed. `profiles` has `username` and `role`; it is not readable by `anon`, so a `security definer` function is required, the same pattern other `web_*` RPCs use. The commented-out markup (section 10, left half) is in `apps/web/src/components/Home.tsx`.

## Goals / Non-Goals

**Goals:**
- Real, cheap ranking with no new tables.

**Non-Goals:**
- Upvotes or "helpful" votes on feedback (no data exists).
- A full contributors page or per-user profile pages.
- Time windows (all-time only for now).

## Decisions

- **Ranking source.** Approved feedback first, annotations as tie-breaker, matching the band's "By approved corrections" kicker. Alternative: a weighted score. Rejected as harder to explain to visitors.
- **Who is eligible.** Only role `user`. Admins approve feedback and edit content directly, so they would dominate and the band is meant to credit the community. Role is read at query time, so a promoted user drops off.
- **Function.** `public.web_top_contributors(p_limit int default 5) returns table(rank int, username text, corrections_approved int, annotations int)`, `language sql stable security definer set search_path = public`, `p_limit` clamped to 1..20, grants `execute` to `anon, authenticated`. Two grouped subqueries joined on profile id; rows with both counts 0 are excluded; `row_number()` gives the rank.
- **Data layer.** `packages/data/src/queries/contributors.ts` (`fetchTopContributors(limit)` via `callRpc`), `topContributorsQueryOptions(limit)` in `query-options/site.ts`, mapping snake_case to `{ rank, username, correctionsApproved, annotations }`.
- **SSR.** Prefetch in the home loader with `prefetchForSsr`, which tolerates failure.

## Risks / Trade-offs

- Counting over all feedback and annotations on each home load. Both tables already have `created_by` indexes (`feedbacks_creator_idx`; check `line_annotations`). At the current size this is fine; if it grows, cache with a short `staleTime` or a materialized view.
- Showing usernames publicly might surprise someone. Usernames are already shown next to annotations, so no new exposure; an opt-out can be a later change.
