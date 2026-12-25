# Tasks

## 1. Transcription service

- [x] 1.1 Close out and archive `admin-generate-verse` so `verse-generation` is a main spec; verify `openspec/specs/verse-generation/spec.md` exists
- [ ] 1.2 Keep macOS awake while a job runs in `apps/admin/dev/generate-verse-plugin.mjs`; verify with `pmset -g assertions` during and after a job
- [ ] 1.3 Throw `TranscriptionUnavailableError` from `src/api/generateVerse.ts` for an unreachable, dropped or busy service; verify with the queue tests

## 2. Queue

- [ ] 2.1 Replace the single-run store with the stored queue (add, remove, retry, clear) and the runner (lock, one at a time, abort on removal, resume, retry when unavailable); verify with `useGenerateVerse.test.ts`

## 3. Console

- [ ] 3.1 Replace the modal and confirmation with the row button states (Generate Verse, Add to queue, Queued, Generating); verify with `VersesTable.test.tsx`
- [ ] 3.2 Add the floating button and panel to the layout behind `import.meta.env.DEV` and the superadmin role; verify with component tests and a look in the browser in light and dark, wide and narrow
- [ ] 3.3 Update `README.md`, `CLAUDE.md` and `CHANGELOG.md` in `apps/admin`; verify they no longer mention the modal

## 4. Integration

- [ ] 4.1 Run the root typecheck and tests and the admin lint; build the admin and verify `dist` contains neither the endpoint nor the queue
