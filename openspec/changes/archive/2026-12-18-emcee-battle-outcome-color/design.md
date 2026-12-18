# Design

## Context

`web_emcee_battles` returns each battle through `web_battle_card`, which already includes `winners` (emcees with `battle_emcees.is_winner`). The website (`EmceeDetail.tsx`) and the mobile app (`EmceeProfile.tsx`) render the history rows separately.

## Goals / Non-Goals

**Goals:** one outcome rule shared by both apps; a marker readable without colour.

**Non-Goals:** spoiler-mode masking; marking draws (a battle where both emcees are winners counts as a win for each).

## Decisions

- **Shared helper** `emceeBattleOutcome(battle, emceeId): 'won' | 'lost' | null` in `packages/data` (next to the emcee query), so web and mobile cannot disagree. Alternative: a copy in each app — rejected, the rule would drift.
- **Marker shape:** a thin vertical bar on the row's left edge in `success` / `destructive`, plus a small "W" / "L" badge before the opponent's name, with an accessible label ("Won" / "Lost"). Both colours already exist in the shared palette, so no new tokens.

## Risks / Trade-offs

- [Older battles with no winner recorded show nothing] → intended; the admin "No winner yet" filter exists to fill them in.
