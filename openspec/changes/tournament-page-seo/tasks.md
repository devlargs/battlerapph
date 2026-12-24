# Tasks

## 1. Database

- [ ] 1.1 Add venues, previous and next to `web_tournament_detail` in a migration, with checks and a changelog line; verify the migration replay passes
- [ ] 1.2 Apply it to the hosted project; verify Isabuhay 2013, 2014 and 2026 there
- [ ] 1.3 Add the fields to `TournamentDetail`; verify typecheck passes

## 2. Search data

- [ ] 2.1 Title, event data and battle list on the route; verify with tests

## 3. Page

- [ ] 3.1 Summary above the bracket, battle names as link text and round headings; verify with tests for the text and hidden results
- [ ] 3.2 Previous and next tournament links, shared with the event page; verify both pages in the browser

## 4. Finish

- [ ] 4.1 Update CLAUDE.md and the changelog; verify the served HTML of a decided and an empty tournament, phone and desktop widths, and that root tests and typecheck pass
