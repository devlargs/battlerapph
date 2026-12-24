# Tasks

## 1. Background send

- [ ] 1.1 Rework `useLineCorrections` to track each line as sending, pending or failed (with draft and reason), expose `send`, `statusOf` and `draftFor`, report failures by toast and drop the success toast; cover it with a hook test
- [ ] 1.2 Make `useLineCorrectionForm` start from a kept draft, close on submit and drop its submitting state; update both correction forms

## 2. Line status

- [ ] 2.1 Battle page transcript: spinner in the pencil's place while sending, "Not sent" label on failure, no pencil for a sending line
- [ ] 2.2 Watch mode (synced and plain lines): the same spinner and "Not sent" label
- [ ] 2.3 Add a CHANGELOG line under `[Unreleased]` in `apps/web/CHANGELOG.md`

## 3. Verification

- [ ] 3.1 `npm run test` and `npm run typecheck` pass from the repo root
