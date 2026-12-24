## Why

The old site let fans suggest fixes to an emcee's profile. The database, the `submit` service and the admin review (difference view, approve applies the field) still support emcee feedback, but the website has no way to send it, so the only way to fix a wrong name, bio or social link is to contact the team.

## What Changes

- A "Suggest an edit" button on the emcee profile opens a form: pick a detail (alias, first name, last name, short description, bio, Facebook, Instagram, Twitter, YouTube, Spotify), see its current value, and write the new one.
- Anyone can open the form and write a suggestion; sending needs a signed-in account (the send button opens sign-in) and a passing reCAPTCHA v3 check, like lyric corrections.
- Social links must be web addresses; a suggestion must differ from the current value and stay within the detail's length.
- After sending, the form says it went to review and points to the settings page, where it appears in "Your feedback".
- Hometown suggestions are left out for now: the admin needs a recognised province to apply one, and there is no shared province list yet.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `emcee-profiles`: the profile offers "Suggest an edit".

## Impact

- `packages/data`: `EMCEE_EDIT_FIELDS`, `validateEmceeEdit`, `submitEmceeEdit`, `emceeEditMessage`, with tests.
- `apps/web`: the button and dialog on the emcee page, a form hook, the settings empty-state copy, docs and changelog.
- No database, edge function or admin change: `submit` already accepts emcee feedback with these fields and the admin already reviews and applies them.
