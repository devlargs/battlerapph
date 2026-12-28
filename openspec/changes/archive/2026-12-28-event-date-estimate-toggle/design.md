# Design

## Context

The note is plain text of at most 500 characters, saved with the event and shown on its page. Some events already hold the sentence, typed by hand.

## Decisions

- The switch has no state of its own: it reads the note and edits it. A separate column would need a migration and could disagree with the note.
- The sentence goes on its own line after existing text, so nothing the admin wrote is changed.
- The switch works in both the create and the update form, since they are one form.

## Risks / Trade-offs

- Rewording the sentence by hand turns the switch off, because the note no longer holds it → the note stays visible right under the switch.
- Adding the sentence can pass 500 characters → the note's existing check says so and nothing is saved.
