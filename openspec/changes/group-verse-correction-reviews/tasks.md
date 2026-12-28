# Tasks

## 1. Backend

- [ ] 1.1 Migration: `feedback_inbox`, `admin_line_corrections`, `review_line_corrections`, and `approve_line_correction` delegating to it, with checks
- [ ] 1.2 Apply it to the Supabase project

## 2. Admin data

- [ ] 2.1 Read the list from `feedback_inbox`; add the review query and mutation, and update a reviewed row in place, with tests
- [ ] 2.2 Accept and Reject on a row act on all its lines in one request, with tests

## 3. Admin review

- [ ] 3.1 Word diff and the builder of changed and collapsed sections, with tests
- [ ] 3.2 Side-by-side review with a decision per line and one apply button, replacing the single-line review, with tests
- [ ] 3.3 Show the number of lines on the row

## 4. Wrap up

- [ ] 4.1 Update the `CLAUDE.md` files and changelogs
- [ ] 4.2 `npm run test`, `npm run typecheck` and the admin lint pass
