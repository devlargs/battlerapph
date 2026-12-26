# Tasks

## 1. Website

- [x] 1.1 Turn analytics on only for an indexable build with an id, and off on localhost; verify with unit tests for staging, localhost and the live site
- [x] 1.2 Update `apps/web/CLAUDE.md` and the changelog; verify root tests and typecheck pass

## 2. Check

- [x] 2.1 Verify the page served by the local dev server has no analytics code with an id set, and with a render test that the head tag is absent without the indexable setting and present with it
