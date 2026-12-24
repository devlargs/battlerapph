## Why

The admin feedback review shows the current and suggested text side by side, with changed words highlighted. The highlight is built as HTML from the raw text, so a fan who sends a suggestion containing markup (for example an image tag with a script handler) can run script in an admin's browser when the admin opens it. Line corrections already escape their text; battle, emcee, league and venue feedback does not.

## What Changes

- The admin text comparison escapes both texts before highlighting them, for every feedback kind, including when one side is empty.
- Line correction review stops escaping on its own, so nothing is escaped twice.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `feedback-and-contact`: feedback text shown to admins is always shown as text, never as markup.

## Impact

- `apps/admin/src/utils/getTextDifferences.ts`, `apps/admin/src/pages/Feedbacks/components/LineCorrectionReview.tsx`, tests, `apps/admin/CHANGELOG.md`.
- No database, website or edge function change.
