# Proposal

## Why

"Show my feedback publicly" is off until a user finds it in their settings, so almost no fan is credited for the corrections they send. Sharing should be the default, with the switch there to turn it off.

## What Changes

- New accounts start with "Show my feedback publicly" on.
- Accounts that already exist keep their current setting. What they sent was sent while the privacy policy said only they and the admins could see it.
- The privacy policy says feedback is public unless its author turns the switch off, and that accounts from before this change stay private until they turn it on.

This reverses the rule in `user-accounts` that the switch is off for every account.

Out of scope: turning sharing on for existing accounts; any change to the switch or the user page.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `user-accounts`: "Feedback privacy setting" is on by default for new accounts.
- `legal-pages`: the privacy policy states the new default.

## Impact

- `supabase`: one migration changing the default of `profiles.show_feedback`.
- `apps/web`: privacy policy text.
- `tools`: the user pages migration check.
