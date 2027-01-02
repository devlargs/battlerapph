# Design

## Context

Emcee references are made only in the highlight reference form
(`LineTextHighlightField`). On 2027-01-02 two battles already had repeated
emcee references: four emcees, each on two or three lines.

## Decisions

- **Per battle, not per round or verse group.** "Battle verse" is read as the
  battle's whole transcript, the thing the verse editor opens and saves.
- **Checked in the form, not on save.** The editor saves by itself and replaces
  every reference. Rejecting repeats on save, or with a unique index, would stop
  all saving in the two battles until someone cleaned them up.
- **Alert in the form with the button disabled.** The alert sits by the button it
  blocks and names the line, so the admin can find the earlier reference.
- **Old repeats stay.** Opening one shows the alert; it can be deleted or given
  another emcee.

## Risks / Trade-offs

- The database does not enforce the rule. Only this form writes emcee references,
  and a save based on an older version is already refused.
