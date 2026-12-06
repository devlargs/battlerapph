# Design

## Context

`line_annotations` RLS already allows update/delete only by the owner or an admin (`core_schema.sql`), and the `line_annotations_guard` trigger re-checks the span on update. The site only inserts. `web_battle_annotations` (security invoker) returns the username but not the author. Corrections have no backend path the site can use: `submit` requires a reCAPTCHA token and the site has no reCAPTCHA.

## Goals / Non-Goals

**Goals:** persist edit/delete; hide controls the visitor cannot use; stop faking correction submissions.

**Non-Goals:** wiring reCAPTCHA into the site (needs owner approval: new third-party script and env var); moving an annotation to another line.

## Decisions

- **Author id, not `isMine`.** Return `authorId` (the profile uuid, already public through `public_profiles`) from `web_battle_annotations`. The client compares it with the signed-in user id, or shows actions for admins via the profile role. A server-computed `isMine` would be stale when the session changes after the list loads.
- **Zero rows = refused.** RLS silently filters an update/delete the caller may not make, so the service uses `.select('id')` and treats an empty result as `unauthorized`. Database errors map through the existing `annotationWriteFailure`.
- **Edits keep the line.** An update writes `start_index`, `end_index` and `body` only; the line is fixed by the panel it is edited from.
- **Hide corrections rather than relax captcha.** Letting signed-in feedback skip reCAPTCHA would weaken a spec'd control without the owner's agreement; adding reCAPTCHA needs approval. Hiding is reversible: the removed correction panel is in git history for when one of those is chosen.

## Risks / Trade-offs

- [Correction feature disappears] → It never saved anything; the owner is told the two ways to bring it back.
- [Site built before the migration is pushed] → `authorId` is missing, so no Edit/Delete shows (safe default). The migration is applied first.

## Migration Plan

Push the migration (`create or replace function`), then deploy the site. Rollback: the old function body is in `20261206000800_limit_annotation_writes.sql`.
