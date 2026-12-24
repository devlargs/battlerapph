# Tasks

## 1. Website

- [x] 1.1 Request the analytics script after `load` and idle, keeping the inline stub in the head; verify with unit tests for loading, already loaded, no idle callback and cleanup
- [x] 1.2 Update `apps/web/CLAUDE.md` and the changelog; verify root tests and typecheck pass

## 2. Production check

- [x] 2.1 Open a production build in Chrome; verify the script starts after `load`, one page view is sent for the first page, each page view queued before the script arrives is sent once, navigations send the same hits as the live site, and the console shows no CSP violation
