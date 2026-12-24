# Tasks

## 1. Website

- [ ] 1.1 Request the analytics script after `load` and idle, keeping the inline stub in the head; verify with unit tests for loading, already loaded, no idle callback and cleanup
- [ ] 1.2 Update `apps/web/CLAUDE.md` and the changelog; verify root tests and typecheck pass

## 2. Production check

- [ ] 2.1 Open a production build in Chrome; verify the script starts after `load`, one page view is sent for the first page and one per navigation, and the console shows no CSP violation
