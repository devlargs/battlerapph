# Design

## Context

`roundNumber` is an integer on every line (`battles.verses`, `battle_lines.round_number`) and verse group (`verse_groups.round_number`), with no range check. Queries, the editor and the website all sort by it. On 2026-12-25 no stored round was below 1 or above 9.

## Goals / Non-Goals

**Goals:** Intro before round 1 and Judging then Results after the last round, everywhere rounds are listed, with no change to stored data.

**Non-Goals:** arbitrary section names, a custom order, reclassifying existing lines.

## Decisions

- **Reserved numbers: Intro 0, Judging 1000, Results 1001.** Numeric order is already the running order, so every existing sort, filter and function keeps working. A text column would need a migration of about 386,000 lines, every function that returns rounds and an explicit order.
- **A fixed set, not free text.** A free name has no place in the running order. Another section is one more entry in the shared list.
- **Numbered rounds are 1 to 99**, so a typed number can never land on a section.
- **The rules live in `@battlerapph/utils`**, because the admin console does not use `@battlerapph/data`.
- **Sections are in the editor's list by default**, so they are ready in every round dropdown; unused ones can be removed like any other round.

## Risks / Trade-offs

- An app version from before this change shows "Round 1000" for a section → admin and web deploy from the same push; the mobile app has no released build that shows rounds.
