# Tasks

## 1. Server

- [ ] 1.1 Load the three main lists through a helper that fails the page on the server only; verify with a test that makes each query fail and expects status 500, and 200 when only optional parts fail
- [ ] 1.2 Document the helper in `apps/web/CLAUDE.md`; verify it names when to use it

## 2. Browser

- [ ] 2.1 Show an inline error with "Try again" and no zero counts on the three pages; verify with component tests

## 3. Finish

- [ ] 3.1 Add the changelog line; verify root tests and typecheck pass
- [ ] 3.2 Run a production build against a database stand-in that fails each query; verify 500 with `no-store`, then 200 once it recovers
