# Proposal

## Why

The website loads reCAPTCHA only when a form opens, but Google's badge then stays in the corner of every page the visitor goes to next, over content that has no form.

## What Changes

- The reCAPTCHA badge shows only while a form that uses it is open: the contact form, the lyric line editor and the "Suggest an edit" and "Suggest a correction" forms.
- Closing the form or going to another page hides the badge. Opening a form again brings it back.

Out of scope: when reCAPTCHA loads, how submissions are checked, and the mobile app.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `feedback-and-contact`: the reCAPTCHA badge is visible only while a form that uses it is open.

## Impact

`apps/web`: a new hook used by the five form hooks, one rule in `styles.css`, `CLAUDE.md` and `CHANGELOG.md`. No data or dependency changes.
