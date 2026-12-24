# Tasks

## 1. Supabase

- [ ] 1.1 Migrations: feedback field `image`; private bucket `suggestions` with read and delete rules. Verify with `tools/src/migration-checks/emcee-avatar-suggestion.mjs`.
- [ ] 1.2 `submit` accepts `picture` for emcee `image` feedback (`submit/picture.ts`). Verify with `tools/src/function-checks/picture.test.mjs`.
- [ ] 1.3 Apply the migrations and deploy `submit` to the hosted project; docs and changelog.

## 2. Data package

- [ ] 2.1 `image` field, checks, picture sending and `suggestedPictureUrl`. Verify with tests.

## 3. Website

- [ ] 3.1 Picture service and the Avatar detail in the edit form. Verify with component tests and in a browser at phone and desktop widths.
- [ ] 3.2 The picture in "Your feedback"; docs and changelog.

## 4. Admin

- [ ] 4.1 Avatar review with approve and saved-copy fallback. Verify with a component test; docs and changelog.

## 5. Integration

- [ ] 5.1 Root `npm run test`, `npm run typecheck` and `npm run lint` pass.
