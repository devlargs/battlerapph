# Tasks

## 1. Event header

- [x] 1.1 Rework the event page header in `EventDetail.tsx`: whole poster (`object-contain`, height-capped), blurred poster backdrop, title and facts beside the poster on wide screens and below on phones; verify by typecheck and reading the page markup
- [x] 1.2 Make the poster a button that opens it full size in the existing dialog (hidden title = event name, Escape / close button / outside click close it); no button when there is no poster
- [x] 1.3 Update the loading skeleton to the new layout

## 2. Wrap up

- [x] 2.1 Add a CHANGELOG line under `[Unreleased]` in `apps/web/CHANGELOG.md`
- [x] 2.2 Run `npm run typecheck` and `npm run test` from the root; both pass

## Workflow follow-up

- Archive the change and commit to `staging` locally
