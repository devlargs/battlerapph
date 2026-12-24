# Proposal

## Why

`lyric-line-corrections` let feedback skip reCAPTCHA because the website had no key. The owner has a reCAPTCHA site key (v3, as the old site used), so feedback can be protected the same way contact messages are, on top of the sign-in and rate limits.

## What Changes

- `submit` requires a valid reCAPTCHA token for feedback again. It checks after validation, the limits and the line match, and before the insert.
- The website loads Google reCAPTCHA v3 only when a correction form is sent (not on every page). It reads the key from a new public variable `VITE_RECAPTCHA_SITE_KEY` and sends the token with the correction.
- The content security policy allows reCAPTCHA's script hosts (`https://www.google.com/recaptcha/`, `https://www.gstatic.com/recaptcha/`).
- A failed reCAPTCHA check keeps the draft and shows "Captcha check failed. Please try again.".
- If the site key is not configured, the form says corrections cannot be sent right now instead of sending a request that is sure to fail.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `feedback-and-contact`: Submission service needs reCAPTCHA for feedback too; removes "Feedback needs no reCAPTCHA".
- `lyric-corrections`: Failed sends cover the reCAPTCHA failure and a site with no key.

## Impact

- `supabase/functions/submit/index.ts`, `supabase/CLAUDE.md`, `supabase/CHANGELOG.md`. Needs the `RECAPTCHA_SECRET_KEY` secret on the project; it is not set today, so contact messages also fail reCAPTCHA right now.
- `packages/data`: `submitLineCorrection` takes the token; new `captcha_failed` and `captcha_unavailable` results.
- `apps/web`: reCAPTCHA loader, `lib/env.ts`, `.env.example`, CSP in `lib/security-headers.ts`, the correction form hook, `CLAUDE.md`, `CHANGELOG.md`. Railway: `VITE_RECAPTCHA_SITE_KEY` on `web` and `web-staging`.
- No new npm package.
