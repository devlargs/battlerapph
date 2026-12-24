# Tasks

## 1. Target helper

- [ ] 1.1 Add `apps/web/src/lib/line-action-target.ts` (pick the line the actions sit on from focus, hover, open and playing lines) with `line-action-target.test.ts`; verify `npx vitest run src/lib/line-action-target.test.ts` passes

## 2. Battle page transcript

- [ ] 2.1 Add `.lyric-*` component classes to `styles.css` and use them in `BattleLyricsPanel.tsx`, with the text size set once on the list; verify `npm run typecheck -w webapp`
- [ ] 2.2 Render one "Suggest correction" button portalled into the line in reach; verify in the built app that hover, Tab from a timestamp, and tapping a line show it and that it opens the form

## 3. Watch sidebar

- [ ] 3.1 Move `LyricLineRow` and the plain view rows to `.wline*` classes in `watch-sidebar.css`, with distance and font scale as data attribute / container variable; verify the synced view still enlarges and fades lines around the playing one
- [ ] 3.2 Render one Annotate + Suggest correction pair portalled into the line in reach (synced and plain view); verify in the built app with mouse and keyboard

## 4. Verification

- [ ] 4.1 Build and serve the production app; verify with `curl` that `/battles/damsa-vs-towpher` is under 300 KB, `/battles/loonie-abra-vs-shehyee-smugglaz` under 600 KB, and the watch page under half of 1.21 MB, with every line's text and `line-…` id present
- [ ] 4.2 Add a CHANGELOG line under `[Unreleased]` in `apps/web/CHANGELOG.md`; `npm run test` and `npm run typecheck` pass from the root

## Workflow follow-up

- Archive the change once verified.
