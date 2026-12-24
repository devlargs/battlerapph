# Proposal

## Why

The footer Submissions dialog tells visitors to email `submissions@battlerapph.com`. Messages sent that way never reach the admin console, while a contact inbox (the `contacts` table, the `submit` edge function's `contact` kind and the admin Contacts page) already exists and nothing on the website uses it.

## What Changes

- The Submissions dialog replaces the email address with a contact form: first name, last name, email and message.
- Sending the form posts a contact message through the existing submission service (reCAPTCHA, rate limit), so it lands in the admin Contacts inbox.
- The dialog shows a sent confirmation, inline validation, and the service's errors (rate limit, captcha, network).
- Visitors do not need to sign in to send a contact message.
- No database, edge function or admin changes.

## Capabilities

### New Capabilities

### Modified Capabilities
- `site-navigation`: the Submissions dialog shows a contact form instead of the email address.
- `feedback-and-contact`: the website offers a contact form that sends contact messages to the inbox.

## Impact

- `packages/data`: a contact submission query (validation, messages, call to `submit`).
- `apps/web`: `AppShell` Submissions dialog, a contact form hook and component, tests.
- The mobile app's Submissions screen still shows the email; out of scope here.
