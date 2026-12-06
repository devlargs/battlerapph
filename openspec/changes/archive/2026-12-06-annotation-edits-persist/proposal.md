# Proposal

## Why

Issue #20: on the watch page, Edit and Delete on an annotation and "Send correction" on a lyric line only change what is on screen. Nothing is saved, so the change is gone on reload, and Edit/Delete are offered on other people's annotations too.

## What Changes

- Editing and deleting an annotation are saved to the database; the screen changes only after the save succeeds, and a refused or failed save shows a message.
- Edit and Delete are shown only on annotations the visitor wrote, or on every annotation for an admin.
- The battle's annotation list also returns each annotation's author id so the site can tell which ones are the visitor's.
- The line correction feature is hidden until it can really be sent. The only way to store feedback is the submission service, which requires a reCAPTCHA token, and the site has no reCAPTCHA (adding it is a new third-party script plus a new setting, which needs the owner's approval). The footer no longer says corrections are sent from the transcript.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `line-annotations`: editing and deleting from the site are saved, are offered only to the author or an admin, and the list identifies each annotation's author.
- `battle-watch-mode`: no line correction control is offered while corrections cannot be saved.

## Impact

- New migration replacing `web_battle_annotations` (adds `authorId`); check in `tools/src/migration-checks/annotations.mjs`.
- `apps/web`: annotation service (update/delete), annotation hook, annotation panel, lyrics sidebar and line row (correction control removed), footer copy, tests, CHANGELOG.
- `supabase/CHANGELOG.md`.
