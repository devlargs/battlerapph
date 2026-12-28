# Design

## Context

"Add multiple" on the Battles page (`AddBattlesModal`, `useAddBattles`,
`lib/lineup.ts`) sets the pattern: pasted lines become draft rows, nothing is
saved until one button creates them in order, refused rows stay with a reason.
`saveEvent` creates one event; event names are unique in the database.

## Goals / Non-Goals

- Goal: ten events of one league take one paste, two picks and one save.
- Non-goal: new database rules. "Superadmin only" is a console rule for this
  button, as it is for battles; any admin can still use Add.

## Decisions

- **Same behaviour as the battles window**, so there is one thing to learn:
  drafts in an in-memory store, issues shown after a save is tried, a sticky
  footer, created rows leaving with the same animation.
- **Call `saveEvent` once per event, in order**, through a helper shared with
  battles. An all-or-nothing RPC would lose nine good events to one taken name,
  and could not download pictures.
- **League and location are picked once and followed.** A draft holds `null`
  until its own field is changed, and the picked value is read on render, so
  changing the shared one later still updates every row that was not changed.
- **Dates are read from the end of a line** by a pure parser that accepts
  "Dec 14, 2024", "14 Dec 2024" and "2024-12-14". Day-first dates need a
  separator before them, or "Ahon 15 December 2024" would be read as the 15th.
  "12/11/2024" is ambiguous and is not read. A date that is not understood stays
  in the name, where it is visible, and the date is asked for on save. The date
  field uses the same parser, so an old date can be typed.
- **Picture is a link only.** The full picture field uploads files at once and is
  tall; ten of them would bury the list.
- **Shared leaving row.** The "Created" row markup and CSS move from
  `DraftBattleRow` to `components/LeavingRow`, used by both windows.

## Risks / Trade-offs

- A picture link whose site blocks downloads makes that event fail. → It stays
  with the reason; clear the link and save again.
- A name already on the site is only found while saving. → The database refuses
  it and the row says so.
