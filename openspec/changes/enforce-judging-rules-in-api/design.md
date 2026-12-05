# Design

## Context

`save_battle_judging` (migration `20261202000200_admin_functions.sql`) checks only the array shape, promo battles, the judge id prefix and that votes go to battle emcees. The console (`apps/admin/src/pages/Verses/components/JudgingModal.tsx`) adds comment, vote-count, battler and duplicate checks. Migrations are append-only, so the function is replaced in a new migration.

## Goals / Non-Goals

**Goals:**
- The API enforces exactly what the console enforces, plus judge-id existence.

**Non-Goals:**
- Changing the console's form or messages.
- Rewriting judging already stored.

## Decisions

- **Vote count from the format, not the emcee count.** The console derives the count from how many emcees are selected. The API uses the battle's format, which `save_battle` already ties to the emcee count, so both give the same number. The format is the more direct source.
- **Empty comment.** A comment counts as empty when it is blank after removing HTML tags and whitespace, so the editor's empty `<p></p>` is rejected, matching the console.
- **New judges by name stay allowed.** An entry with no judge id and a name keeps creating or reusing a judge. It is then checked for duplicates like any other.
- **One key per rule.** Each rule gets its own `battle_judging_*` key instead of reusing `battle_judging_invalid`, so `handleApiError` can show the console's existing sentence. `battle_judging_invalid` stays for a malformed array or entry.

## Risks / Trade-offs

- [Existing judging that breaks the rules can no longer be re-saved unchanged] → The console's "Update" re-sends the whole list. Before deploying, run a one-off query listing battles whose stored judging breaks the rules, and fix them in the console.
- [A direct API caller with looser data breaks] → Only the admin console calls this function today.

## Migration Plan

1. Run the read-only audit query against production and fix any battles it lists.
2. Push the migration (`npx supabase db push`) and deploy the admin with the new error mapping.
3. Rollback: a follow-up migration restoring the previous function body.
