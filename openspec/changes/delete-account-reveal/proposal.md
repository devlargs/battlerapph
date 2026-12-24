# Proposal

## Why

The settings page always shows the red "This cannot be undone" box and its username field, even to people who only came to change the theme. A warning that is always there reads as an error and loses its weight when it matters.

## What Changes

- The "Delete account" section on `/account/settings` first shows only its heading and a "Delete account" button.
- Pressing the button replaces it with the existing warning, username field and final "Delete account" button.
- A new "Cancel" button closes the form again and clears what was typed.
- Keyboard focus follows: into the username field on open, back to the first button on cancel.
- Unchanged: the exact-username rule, the staff refusal, the success message and the deletion service.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `user-accounts`: adds when the account deletion form is shown on the settings page. The deletion rules themselves are still in the open `account-deletion` change; this adds a separate requirement and does not alter them.

## Impact

- `apps/web/src/components/DeleteAccountSection.tsx` and its test
- `apps/web/CHANGELOG.md`
- No database, edge function, data package or dependency change
