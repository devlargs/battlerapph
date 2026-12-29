# Proposal

## Why

Most battles say "No official decision recorded", and a recorded decision can name the wrong judge or vote. Fans who were there or watched the video can fix a lyric, the lineup or a fact, but have no way to report the judges.

## What Changes

- The Judges tab of a battle offers "Suggest a correction", also when no judges are recorded.
- The form lets a fan report a missing judge, pick a listed judge, or describe something else about the judges.
- Admins see the battle's recorded judges and their votes next to a battle facts correction.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `battle-detail`: the judges' decision can be corrected by fans
- `feedback-and-contact`: battle facts corrections also cover the judges, and their review shows the recorded judges

## Impact

- `apps/web`: battle page, the shared correction form's wording, "Your feedback" empty text, tests, `CHANGELOG.md`
- `apps/admin`: battle facts review, tests, `CHANGELOG.md`
- No migration, edge function change, dependency or environment variable
