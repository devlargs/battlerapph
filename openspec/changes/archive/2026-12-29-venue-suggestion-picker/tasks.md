# Tasks

## 1. Website

- [x] 1.1 Offer every venue and "Something else" when "Venue" is picked on an event or battle, with the text box only for "Something else"; verify with tests of the dialog (list, sending a pick, sending typed text, venues that cannot be loaded)
- [x] 1.2 Update `apps/web/CHANGELOG.md` and `apps/web/CLAUDE.md`; verify they describe the dropdown

## 2. Admin console

- [x] 2.1 Find the venue and the event a venue correction names; verify with tests for one match, no match, two matches, same venue and a missing event
- [x] 2.2 Apply it in `acceptFeedback` and name it in the list's confirmation; verify with tests that only the venue is saved and a refused save leaves the item pending
- [x] 2.3 Add "Apply and approve" and "Approve only" to `CorrectionReview` for event and battle venue corrections; verify with tests
- [x] 2.4 Update `apps/admin/CHANGELOG.md`, `apps/admin/CLAUDE.md` and `supabase/CLAUDE.md`; verify they describe the new rule

## 3. Verification

- [x] 3.1 `npm run test` and `npm run typecheck` pass from the root
- [x] 3.2 Look at the dropdown in the running website at phone and desktop widths
