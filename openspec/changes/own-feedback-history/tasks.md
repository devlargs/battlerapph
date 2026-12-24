# Tasks

## 1. Database

- [ ] 1.1 Migration adding `withdrawn` to `feedback_status`; migration with `feedbacks_status_guard`, `withdraw_feedback` and `web_my_feedback` and their grants. Verify with `tools/src/migration-checks/own-feedback.mjs` (own rows only, paging and filter, targets, withdraw rules, guard, anon gets nothing) via `npm run test -w battlerapph-tools`.
- [ ] 1.2 `supabase/CLAUDE.md` and `supabase/CHANGELOG.md`.

## 2. Data package

- [ ] 2.1 `fetchMyFeedback`, `withdrawFeedback`, `myFeedbackQueryKey`, the item type and the line-correction parsing, exported. Verify with tests (`npm run test -w @battlerapph/data`).

## 3. Website

- [ ] 3.1 "Your feedback" section on the settings page: filters, list, statuses, Load more, inline withdraw confirm, empty and error states. Verify with a component test and the web typecheck.
- [ ] 3.2 `apps/web/CLAUDE.md` and `apps/web/CHANGELOG.md`.

## 4. Admin

- [ ] 4.1 `withdrawn` in the status type, filter options, stats and badge; no Reject or Approve on withdrawn items. Verify with the admin typecheck and tests; update `apps/admin/CHANGELOG.md`.

## 5. Integration

- [ ] 5.1 Root `npm run test`, `npm run typecheck` and `npm run lint` pass; push both migrations to the hosted project.

## Workflow follow-up

- Archive and commit to `staging`.
