# Tasks

## 1. Data layer

- [x] 1.1 Add `packages/data/src/queries/contact-message.ts` (validate, messages, submit via `submit` kind `contact`), export it, and cover it in `packages/data/src/__tests__/contact-message.test.ts`; verify `npx turbo run test --filter=@battlerapph/data` passes

## 2. Website

- [x] 2.1 Add `apps/web/src/hooks/use-contact-form.ts` and `apps/web/src/components/ContactForm.tsx` (fields, inline errors, sending state, sent confirmation, send another)
- [x] 2.2 Show `ContactForm` in the AppShell Submissions dialog in place of the email callout; update `AppShell.test.tsx` and add `ContactForm.test.tsx`; verify `npx turbo run test --filter=webapp` passes

## 3. Integration

- [x] 3.1 Run `npm run typecheck` and `npm run test` from the root and verify both pass

## Workflow follow-up

- Archive the change once verified.
