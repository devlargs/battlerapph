# Design

## Context

Lines already have a round, and `JUDGING_ROUND` is a named section. Judging is a
separate list on the battle, replaced as a whole by `save_battle_judging`.

## Decisions

- **The speaker marks whose comment a line is.** Moving lines sets their round to
  Judging and their speaker to the next free "Judge N". This is saved with the
  lines, survives reloads, groups lines that are not next to each other, can be
  corrected with "Set speaker", and needs no migration. A new column for draft
  judges was rejected as more to keep in step with line edits.
- **A real name is kept.** If all selected lines already have one speaker who is
  not a battler, that name stays and is looked up as the judge.
- **Lines stay in the transcript.** They are still part of what was said; moving
  never deletes or hides lyrics.
- **Comments already used are recognised by their text.** A section is left out
  when its speaker is a saved judge or at least half of its lines appear in one
  saved comment. This survives small edits to the comment without storing links.
- **A transcript card the admin did not touch never blocks saving.** It is left
  out and offered again next time. A touched, incomplete one shows what is missing.
- **Saved judging is not read again from the transcript.** Later line edits do not
  change a comment an admin already saved.

## Risks

- A comment rewritten completely, under a placeholder speaker, is offered again.
  It is not saved unless an admin fills it in, and it can be removed.
