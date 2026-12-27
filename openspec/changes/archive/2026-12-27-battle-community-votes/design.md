# Design

## Context

`apps/web/src/components/BattleDetail.tsx` keeps `communityVotes` and `userVotedFor` in `useState` and resets them when the battle changes. Corners are `emcees[0]` and `emcees[1]` of the battle view model. Participants are in `public.battle_emcees (battle_id, emcee_id, position, is_winner)`. User-owned rows elsewhere (`line_annotations`) reference `profiles(id) on delete cascade` and rely on RLS with `auth.uid()`.

## Goals / Non-Goals

**Goals:** a persistent, honest public tally; one vote per account per battle; works for the website now and the mobile app later through `packages/data`.

**Non-Goals:** round-by-round voting, anonymous votes, vote history, anti-sockpuppet measures beyond one vote per account.

## Decisions

- **Schema.** `public.battle_votes (battle_id references battles on delete cascade, user_id references profiles on delete cascade, emcee_id references emcees on delete cascade, created_at, updated_at, primary key (battle_id, user_id))`. The primary key is what makes a second vote impossible.
- **No foreign key to `battle_emcees`.** `save_battle` deletes and re-inserts a battle's participants on every admin save, so a cascading key would erase the battle's votes each time. Participation is checked when a vote is written, and the tally counts only votes for current participants.
- **Which battles.** Exactly two emcees, checked in `set_battle_vote`. Larger battles store no reliable sides.
- **Writing.** `set_battle_vote(p_battle, p_emcee)` is `security definer`, uses `auth.uid()`, upserts (or deletes when `p_emcee` is null) and returns the fresh tally, so the client needs one request. The table has RLS on and no grants for `anon` or `authenticated`, so there is no other way in and nobody can list voters. Refusals: `battle_vote_signed_out`, `battle_vote_not_allowed`.
- **Public tally.** `web_battle_votes(p_battle)` returns `{ counts: { [emceeId]: number }, total, mine }`, with a zero for each participant without votes. `mine` is null for anon.
- **Loaded in the browser only.** The battle page's HTML is cached for an hour, so a server-rendered tally would show old counts, as with reviews. Until the tally arrives the page shows a placeholder, never "0%".
- **Client state.** Optimistic update of the tally, replaced by the server's answer, rolled back on error with a toast. The query key has the user id, so signing in fetches `mine`.
- **Sign-in.** `store/useAuthPrompt.ts` already lets any page open the dialog.
- **Judge links.** Judge ids start with `emc_` for an emcee and `jdg_` for anyone else; only the first has a page.

## Risks / Trade-offs

- Multiple accounts can stack votes. Acceptable for a community archive; the tally is labelled "Community".
- One small tally read per battle page view, over the primary key.
