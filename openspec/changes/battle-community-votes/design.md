# Design

## Context

`apps/web/src/components/BattleDetail.tsx` keeps `communityVotes` and `userVotedFor` in `useState` and resets them when the battle changes. Corners are `emcees[0]` and `emcees[1]` of the battle view model. Participants are in `public.battle_emcees (battle_id, emcee_id, position, is_winner)`. User-owned rows elsewhere (`line_annotations`) reference `profiles(id) on delete cascade` and rely on RLS with `auth.uid()`.

## Goals / Non-Goals

**Goals:** a persistent, honest public tally; one vote per account per battle; works for the website now and the mobile app later through `packages/data`.

**Non-Goals:** round-by-round voting, anonymous votes, vote history, anti-sockpuppet measures beyond one vote per account.

## Decisions

- **Schema.** `public.battle_votes (battle_id text references battles on delete cascade, user_id uuid references profiles on delete cascade default auth.uid(), emcee_id text not null, created_at, updated_at, primary key (battle_id, user_id), foreign key (battle_id, emcee_id) references battle_emcees (battle_id, emcee_id) on delete cascade)`. The composite foreign key guarantees the pick is a participant without a trigger, and removing an emcee from a battle drops votes for them.
- **Which battles.** Votes are accepted for any battle except `ROYAL_RUMBLE`, enforced by a `before insert or update` trigger; the page already shows only two corners, which a rumble does not have.
- **RLS.** Select own rows only (`user_id = auth.uid()`); insert/update/delete own rows only. No one, including admins, reads other people's raw votes through the API.
- **Public tally.** `web_battle_votes(p_battle text)` is `security definer`, returns `{ counts: { [emceeId]: number }, total, mine: emceeId | null }` as JSON. Counts are aggregates only, so no voter is exposed. `mine` is read with `auth.uid()` and is `null` for anon.
- **Writing.** `castBattleVote(battleId, emceeId)` upserts on `(battle_id, user_id)`; `clearBattleVote(battleId)` deletes. Pressing the already-chosen corner clears the vote.
- **Client state.** Optimistic update of the tally query, rolled back on error with a toast; the query is not prefetched for SSR (SSR has no session), only the totals are, so the page renders counts on first paint and fills `mine` after hydration.
- **Opening sign-in from a page.** The sign-in dialog's open state is local to `AppShell` today. Move it into the Zustand auth store (`openAuthDialog()` / `closeAuthDialog()` in `store/useAuthStore.ts`) so any page can ask for it. `battle-scorecards` and `battle-reviews` reuse this.
- **Index.** `battle_votes (battle_id, emcee_id)` for the count.

## Risks / Trade-offs

- Multiple accounts can stack votes. Acceptable for a community archive; the tally is labelled "Community".
- Tally reads on every battle page view: a grouped count over an indexed column per battle is cheap at expected volumes.
