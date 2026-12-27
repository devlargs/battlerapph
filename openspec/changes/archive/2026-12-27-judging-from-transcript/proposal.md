# Proposal

## Why

A battle's transcript usually includes the judges explaining their votes. Today
an admin has to retype or paste that into the Judging window, one judge at a
time, after already transcribing it. The comment should come from the
transcript, so that recording judging is only: who judged, and who they voted for.

## What Changes

- The verse editor's selected-lines bar gets **Move to judging**. It puts the
  selected lines in the Judging section as one judge's comment, under a
  placeholder speaker ("Judge 1", "Judge 2", …).
- The Judging window is redesigned. It opens with one card per judge found in
  the saved transcript, with the comment already filled in, the time it was said
  and a link to that moment in the video. The admin picks the judge and the vote.
- One judge field finds emcees and other judges together and can add a new name.
  The "Is Emcee Judge?" switch and the separate "Add Judge" step are gone.
- Saved judges can be edited in place instead of removed and added again.
- Comments are plain text. The site prints them as text, so the old rich-text
  editor's tags would have been visible to visitors. No judging is stored yet.

Out of scope: guessing the judge or the vote from what is said, and renaming the
speakers in the transcript when judging is saved.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: the selected-lines bar can move lines to judging.
- `battle-judging`: the Judging window starts from the transcript.

## Impact

- `apps/admin`: verse editor bar, Judging window, their tests and changelog.
- No migration, dependency or environment variable; `save_battle_judging` and
  the public site are unchanged.
