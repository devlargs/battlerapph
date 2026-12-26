# Tasks

## 1. Live progress

- [ ] 1.1 Stream searches and opened pages from `dev/generate-emcee-plugin.mjs` as NDJSON; verify with the endpoint tests
- [ ] 1.2 Read the stream in `src/api/generateEmcee.ts` with progress, abort and a separate error for an unavailable service; verify with unit tests

## 2. Queue

- [ ] 2.1 Replace `useGenerateEmcee` with a stored queue run by one tab, sharing the abortable waits with the verse queue; verify order, failure, retry, stop, reload and service retry with tests

## 3. Interface

- [ ] 3.1 Move the look of the transcription panel to `components/FloatingQueue` and stack both buttons in a dock in `Layout`; verify the existing transcription tests still pass
- [ ] 3.2 Add the details panel and the "Add to queue", "Queued" and "Generating" row states; verify with component tests

## 4. Finish

- [ ] 4.1 Update `README.md`, `CLAUDE.md` and `CHANGELOG.md` in `apps/admin`
- [ ] 4.2 Run a real search through the endpoint, look at the panel in a browser, run the root typecheck and tests and the admin lint, and check that a build contains none of it
