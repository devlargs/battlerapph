# Tasks

## 1. Thumbnails

- [x] 1.1 Build thumbnail addresses on `i.ytimg.com` in `packages/utils` and point the early connection in `__root.tsx` at it; verify with the unit tests

## 2. Header

- [x] 2.1 Add `Document-Isolation-Policy` to the website's static headers with a test
- [x] 2.2 Update `apps/web/CLAUDE.md` and the changelog; verify root tests and typecheck pass

## 3. Check

- [x] 3.1 On a production build, verify Lighthouse Best Practices is 100 with YouTube and FlipTop cookies present, and that the player, venue map and reCAPTCHA work
