# Design

## Context

Battle, event, venue, tournament and battle history corrections share one form (`SuggestFactsCorrectionDialog`) and are stored as feedback with field `facts` and content `<Fact>: <text>`. Approving one only marks it approved. Judging itself is entered in the admin's Judging window.

## Goals / Non-Goals

**Goals:** report a missing or wrong judge, vote or comment from where the judges are shown.

**Non-Goals:** structured judge and vote inputs, applying a correction to the battle automatically, the mobile app.

## Decisions

- **Reuse the battle `facts` field** instead of a new `judging` field. Staging and production share one database, and an admin console that does not know a battle field treats approval as "replace the verse". Reuse avoids that, a migration and a function deploy. The content says it is about judges: "A missing judge", "Judge <name>" or "Something else about the judges".
- **Free text**, like every other battle correction. A judge may not be in the archive, and the number of votes depends on the format.
- **The control sits in the Judges tab**, inside the empty state or under the list, not in "The decision" heading, where it would also seem to cover the community vote.
- **Not on promo battles**, which cannot have judging. A wrong promo setting is a battle facts correction.
- **Hidden results stay hidden**: the form lists "Hidden" for a judge's vote and comment.
- **The admin's facts summary gains the judges** and their votes. Comments are left out, since they are long and the Judging window shows them.

## Risks / Trade-offs

- "Your feedback" labels these "Battle · Facts". The text itself names the judges.
