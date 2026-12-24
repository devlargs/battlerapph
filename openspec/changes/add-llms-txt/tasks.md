# Tasks

## 1. The guide

- [ ] 1.1 Text builder in `apps/web/src/lib/seo` with tests for the format, absolute links, omitted parts and escaped names; verify the tests pass
- [ ] 1.2 Cached queries and the `/llms.txt` route, with `no-store` when a part is missing; verify on a production build with the archive reachable and unreachable
- [ ] 1.3 Exempt `/llms.txt` from maintenance and add it to the smoke test; verify the maintenance tests and the smoke test pass
- [ ] 1.4 Update `apps/web/CLAUDE.md` and the changelog; verify the root tests and typecheck pass

## 2. Integration

- [ ] 2.1 Request every link in the generated file from a production build; verify each answers 200 without a redirect

## Workflow follow-up

- Archive the change once verified.
