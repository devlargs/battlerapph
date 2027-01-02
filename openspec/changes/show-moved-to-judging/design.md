# Design

## Context

`moveLinesToJudging` sets the round to `JUDGING_ROUND` and picks one speaker.
**Set round** and a line's own round field can put lines in Judging as well, so
the only reliable sign is the round itself; nothing extra is stored.

## Decisions

- **The round decides the mark.** A line is "moved" when its round is Judging,
  whichever control set it. A separate flag could disagree with the round.
- **Status, not a disabled button.** The bar shows a badge in the button's
  place. A disabled button reads as "not allowed" and has poor contrast.
- **Group as one judge.** Running the move on lines already in Judging splits a
  placeholder judge, names Unassigned lines or merges speakers. The same handler
  runs, under a label that says what it does, only when the speaker would change.
- **Short mark on lines, words on collapsed rows.** A line's text needs the
  width, and a judge often has 50 lines, so a line gets the icon with a tooltip
  and accessible name. A collapsed row has room for the words.
- Marks follow the button: not in promo battles, not in Hidden lyrics, because
  hidden lines never become a judge's comment.

## Risks / Trade-offs

- A battler's line set to Judging is marked too, although the Judging window
  skips battlers. It is in the Judging section, and Group as one judge is offered.
