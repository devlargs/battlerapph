# Design

## Context

The `submit` edge function already accepts `{ kind: 'contact', firstName, lastName, emailAddress, concern, recaptchaToken }`, applies the per-IP limit and reCAPTCHA, and inserts into `contacts`, which the admin Contacts page lists. The website's correction dialogs already follow a pattern: a query in `packages/data` returns a result code, a hook in `apps/web/src/hooks` owns form state and gets a reCAPTCHA token, and a component renders it.

## Goals / Non-Goals

**Goals:** reuse the existing service and inbox; match the correction dialogs' form look and error handling.

**Non-Goals:** changes to the edge function, schema or admin; the mobile app's Submissions screen; email notifications to admins.

## Decisions

- **Query in `packages/data`** (`submitContactMessage`, `validateContactMessage`, `contactMessageText`) so the mobile app can reuse it later. Returns result codes like `submitFactsCorrection`.
- **Validation mirrors the server** (trimmed, non-empty, length caps, same email regex) so most errors show before a round trip; the server stays the authority.
- **No sign-in required**, matching the spec's "Anyone SHALL be able to send a contact message". The function still records the caller id when a session exists.
- **Form lives inside the existing Submissions dialog** in `AppShell`, rendered by a `ContactForm` component; the About dialog stays text. The dialog gets `max-h` + scroll so the form fits small screens.
- **reCAPTCHA preloads when the dialog opens**, not on every page.

## Risks / Trade-offs

- [Without `VITE_RECAPTCHA_SITE_KEY` the token is null] → the form shows "Messages cannot be sent right now", same as corrections.
- [Removing the email leaves no channel if the function is down] → the network error message asks to try again; `CONTACT_EMAIL` stays on the legal pages.
