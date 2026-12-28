# Proposal

## Why

A fan who fixes seven lines of one battle fills the admin feedback list with seven rows, and each needs its own View, confirmation and save. Every approval also rewrites the battle's transcript once. Admins need to read one fan's corrections of a battle once and decide on them once.

## What Changes

- The feedback list shows one row per fan and battle for line corrections with the same status, with how many lines it holds. Paging and totals count rows, not lines.
- View opens those corrections as a side-by-side diff, like a code review: only the corrected lines, in transcript order, with the unchanged lines between them collapsed and expandable.
- Each line can be approved, rejected or left pending (approve is preselected), and one button applies every decision together, as a single verse save.
- Accept and Reject on a row act on all of its lines at once.
- Opening a review takes one request and applying it takes one, however many lines it holds.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `feedback-and-contact`: line corrections are listed, viewed, accepted and rejected per fan and battle

## Impact

- `supabase`: one migration (view `feedback_inbox`, functions `admin_line_corrections` and `review_line_corrections`; `approve_line_correction` keeps its behaviour and delegates), checks
- `apps/admin`: feedback list, its data module, and a new diff review that replaces the single-line one
- Out of scope: grouping other kinds of feedback, grouping one fan's corrections across different battles, and the website, where fans still see and edit each correction on its own
- No new dependency or environment variable
