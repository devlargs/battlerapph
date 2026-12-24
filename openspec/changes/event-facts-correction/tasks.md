# Tasks

## 1. Database and service

- [ ] 1.1 Migration adding `event` to `feedback_page`; migration replacing `web_my_feedback` with an event target; migration checks. Verify with `npm run test -w battlerapph-tools`.
- [ ] 1.2 `submit` accepts event feedback with field `facts`; `supabase/CLAUDE.md` and `supabase/CHANGELOG.md`. Apply the migrations and deploy the function to the remote project.

## 2. Data package

- [ ] 2.1 `submitFactsCorrection` takes `page` and `pageId`; `FeedbackPage` gains `event`; tests; `packages/data/CLAUDE.md`.

## 3. Website

- [ ] 3.1 `lib/event-facts.ts` with `eventFactChoices` and a test.
- [ ] 3.2 The facts form hook and dialog take the page; "Suggest a correction" in the event header. Verify with a component test and the web typecheck.
- [ ] 3.3 "Your feedback" labels event items "Event · Facts" and links to the event; `apps/web/CLAUDE.md` and `apps/web/CHANGELOG.md`.

## 4. Admin

- [ ] 4.1 `FeedbackPage` gains `event`; `useEventQuery`; the feedback modal shows event corrections next to the event's facts and approves without applying. Verify with the admin tests; `apps/admin/CHANGELOG.md`.

## 5. Integration

- [ ] 5.1 Root `npm run test`, `npm run typecheck` and `npm run lint` pass.
