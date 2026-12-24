# Tasks

## 1. Data package

- [ ] 1.1 `EMCEE_EDIT_FIELDS`, `validateEmceeEdit`, `submitEmceeEdit`, `emceeEditMessage`, exported. Verify with tests (`npm run test -w @battlerapph/data`).
- [ ] 1.2 `packages/data/CLAUDE.md`.

## 2. Website

- [ ] 2.1 `hooks/use-emcee-edit-form.ts` and `components/emcee/SuggestEmceeEditDialog.tsx`; "Suggest an edit" button on the emcee profile; sign-in gate, reCAPTCHA, success state with a settings link. Verify with a component test and the web typecheck.
- [ ] 2.2 Settings empty state mentions emcee suggestions; `apps/web/CLAUDE.md` and `apps/web/CHANGELOG.md`.

## 3. Integration

- [ ] 3.1 Root `npm run test`, `npm run typecheck` and `npm run lint` pass.
