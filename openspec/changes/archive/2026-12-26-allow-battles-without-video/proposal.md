# Proposal

## Why

A battle can be decided at the event weeks before its video is released.
Today it cannot be recorded at all: saving a battle needs at least one YouTube
link. Admins need to add it with its winner now and complete it later.

## What Changes

- The battle form gets a **No YouTube video yet** switch, when creating and
  when updating. With it on, the link field is hidden and the battle saves
  without a video. Switching it off asks for a link again.
- The rule "a battle needs at least one link" stays for every save that does
  not say so on purpose, so a link cannot be forgotten by accident. This
  changes the `YouTube links` requirement of `battle-management`.
- The Battles list in the console marks such a battle **No video yet**.
- On the website the battle page says "No video yet" and that the video is not
  out, lists say "No video yet" instead of "0 views", watch mode says there is
  no video yet, the featured battle does not offer to watch it, and search
  descriptions do not invite people to watch it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-management`: a battle may be saved without a video on purpose.
- `battle-detail`: wording when there is no video.
- `battle-watch-mode`: wording and order of the missing-content messages.
- `battle-browsing`: lists show "No video yet" instead of 0 views.
- `home-page`: a featured battle without a video.
- `seo-and-sitemap`: description of a battle without a video.

## Impact

- `supabase`: one migration replacing `save_battle`; no new column.
- `apps/admin`: battle form, battles table, save, error text.
- `apps/web`: battle page, watch mode, lists, home page, battle SEO.
- Out of scope: the mobile app (it already shows "No video linked"), and a
  filter for battles without a video (sorting by fewest views lists them first).
- No dependency or environment variable is added.
