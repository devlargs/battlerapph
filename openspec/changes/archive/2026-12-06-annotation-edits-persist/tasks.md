# Tasks

## 1. Database

- [x] 1.1 Add a migration that replaces `web_battle_annotations` to include `authorId`, with a check in `tools/src/migration-checks/annotations.mjs`; verify `npm run test -w battlerapph-tools` passes
- [x] 1.2 Apply the migration to the hosted project and verify the function returns `authorId`

## 2. Site: annotations

- [x] 2.1 Add `updateAnnotation` / `deleteAnnotation` to the annotation service (zero rows → `unauthorized`) with tests for success, RLS-denied and error paths; verify vitest passes
- [x] 2.2 Make the hook's update/remove async and change local state only on success, with tests; verify vitest passes
- [x] 2.3 Show Edit/Delete only for the author or an admin and show save errors in the panel; verify typecheck and the watch page in the browser

## 3. Site: corrections

- [x] 3.1 Remove the correction control, pending-review state and stub from the lyrics sidebar and fix the footer copy; verify typecheck and the watch page in the browser

## 4. Wrap-up

- [x] 4.1 CHANGELOG entries for web and supabase; update `supabase/CLAUDE.md` / `apps/web/CLAUDE.md` where they describe annotation writes; verify root `npm run test`, `npm run typecheck`, lint and build pass

## Workflow follow-up

- Archive the change once implementation is verified.
