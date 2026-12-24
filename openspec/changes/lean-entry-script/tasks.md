# Tasks

## 1. Entry script

- [ ] 1.1 Build titles, descriptions and structured data in the route loaders; verify every page type's tags and structured data match the build before the change
- [ ] 1.2 Load the toast library on the first message; verify a message appears and the library is absent from the entry
- [ ] 1.3 Replace `nprogress` with a CSS bar; verify with a component test that slow navigations show it and first loads do not

## 2. Database client

- [ ] 2.1 Start auth on demand; verify with unit tests for no session, stored session, return code, later sign-in, another tab's sign-in and a failed download
- [ ] 2.2 Verify in a browser: no client request on `/privacy` signed out, email sign-in, sign-out, a second tab and the Google redirect

## 3. Check

- [ ] 3.1 Add the size check and run it in `ci-staging.yml`; verify it passes, and fails with a limit below the size
- [ ] 3.2 Update `apps/web/CLAUDE.md` and the changelog; verify the entry is under 140,000 bytes and root tests and typecheck pass
