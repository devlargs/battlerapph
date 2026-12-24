# Tasks

## 1. Total results below the pagination

- [x] 1.1 Give the shared admin pagination control a total-results value and render "Total Results: X" centred below the page numbers (number formatted with thousands separators); verify with a component test in the admin test suite
- [x] 1.2 Pass the list query's total (`pageInfo.totalCount`) from every list table that renders the control (battles, emcees, events, tournaments, leagues, locations, reppin, founders, techniques, verses, contacts, feedbacks); verify with `npm run typecheck`
- [x] 1.3 Add a plain-language line under `## [Unreleased]` in `apps/admin/CHANGELOG.md`; verify `npm run test` and `npm run typecheck` pass from the root

## Workflow follow-up

- Archive the change once implemented and verified.
