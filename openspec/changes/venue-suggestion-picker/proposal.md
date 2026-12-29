# Proposal

## Why

A fan who reports a wrong venue has to type its name, so it arrives misspelled or mixed with other text. The admin then has to find the event and set the venue by hand, although the archive already holds nearly every venue a fan could mean.

## What Changes

- On the event and battle pages, picking "Venue" in "Suggest a correction" shows a dropdown with every venue in the archive, A to Z, instead of the text box. The venue listed now is left out.
- The last option, "Something else", brings the text box back for a venue the archive does not have.
- In the admin console, a venue correction that names a venue of the archive gets **Apply and approve**, which sets the event's venue and approves the feedback, and **Approve only**. **Accept** in the feedback list does the same and names the change first.
- A venue typed by hand that the archive does not have keeps the single **Approve**: the admin adds the venue and fixes the event by hand, as today.
- A battle has no venue of its own, so applying a battle's venue correction changes its event, and with it every battle of that event. The confirmation says so.
- This replaces the rule that approving an event or battle correction about the venue never changes the event.

The correction keeps its form, `Venue: <name>`, and the admin console matches the name with the archive's venues exactly. Names are unique today; when two venues share the name, only "Approve" is offered. Corrections sent before this change that hold just a venue's name can be applied too.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `event-pages`: the venue is picked from a list in an event correction
- `battle-detail`: the venue is picked from a list in a battle facts correction
- `feedback-and-contact`: venue corrections that name a known venue can be applied when approved

## Impact

- `apps/web`: the facts correction dialog and its form hook, tests, `CHANGELOG.md`, `CLAUDE.md`
- `apps/admin`: `CorrectionReview`, `acceptFeedback`, `FeedbacksTable`, a venue correction lookup, tests, `CHANGELOG.md`, `CLAUDE.md`
- `supabase/CLAUDE.md`: the note on what the admin applies
- No migration, new dependency or environment variable: the venue list is public and admins may already update events
