# Design

## Context

`feedbacks` is readable by its author and admins (RLS). Content tables hold only the latest `updated_by`, which is always an admin or superadmin, because only they can write content. Most records were last saved by the superadmin. Detail pages are cached for up to an hour, and the server lowercases every page address with a 301.

## Goals / Non-Goals

**Goals:** credit fans and admins; make turning the switch off take effect at once; keep hidden lyric lines and private pictures private; no cost to page speed or search.

**Non-Goals:** an edit history, moderation tools, mobile screens.

## Decisions

- **Sharing is opt-in** (`profiles.show_feedback default false`). Existing feedback was sent while the site kept it private. Publishing it by default would do so without consent.
- **Reads go through two `security definer` functions**, not a new RLS policy. A policy would expose whole rows, including IP addresses.
  - `web_user_feedback(p_username, p_limit, p_offset)` returns null for an unknown user, else `{ username, isPublic, items, totalCount, approvedCount }`, at most 50 a page. Private users get no items and zero counts.
  - `web_last_updated_by(p_id)` returns `{ username }` or null.
- **Who gets the credit.** Taking only `updated_by` would never name a fan. The function compares the record's last editor with the author of the latest approved feedback on it (`verse` feedback carries the battle's id) and takes the more recent; the fan wins a tie, because approving a line saves both in one transaction. Superadmins are dropped before comparing, so their save does not hide an earlier contributor. An admin overwritten by a superadmin cannot be recovered, since only the last editor is stored.
- **Every status but withdrawn is shown**, as the switch is about all of a user's feedback. The author took withdrawn items back. Superadmins can delete an abusive item. Text is shown as plain text, never as links.
- **Lyric corrections of lines the public cannot see are left out**: an item needs a `battle_lines` row, which hidden lines do not have. Avatar suggestions return no content: the file is in a private bucket and an outside link is unreviewed.
- **Both are loaded fresh.** `/user/**` answers `no-store`. The credit is fetched in the browser when the foot of the page comes near, so a cached page never names someone who has since opted out.
- **`noindex, follow` and no sitemap entry.** These pages repeat lyric lines and free text from other pages, so indexing them would compete with the battle pages. The page still has its own title, description, canonical address and `h1`.
- **Usernames are matched without regard to capitals**, with a unique index on `lower(username)`. There are no clashes in the current data. `generate_username` checks the same way, or a sign-up could fail on the index.

## Risks / Trade-offs

- [Unreviewed text becomes public] → only once its author opts in, never indexed, deletable by a superadmin. Reviews and annotations already work this way.
- [Few fan credits at first] → grows as fans opt in; admins are credited meanwhile.

## Migration Plan

Push the migration first (additive; the deployed site ignores it), then deploy the website. To roll back, redeploy the previous website; the column and functions can stay.
