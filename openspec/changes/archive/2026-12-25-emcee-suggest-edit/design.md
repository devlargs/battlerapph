## Context

`submit` (kind `feedback`) accepts `page: 'emcee'` with a `field` from its emcee list and `content` up to 10000 characters, needs a session and a reCAPTCHA token, and applies the 10 an hour per user and 30 per IP limits. The admin `FeedbackModal` compares the suggestion with the emcee's current value and, on approve, saves `{ [field]: content }` (hometown is parsed as JSON). Line corrections already cover the website pieces: `services/recaptcha.ts`, the `useAuthPrompt` sign-in store and the drawer pattern.

## Decisions

- **Fields in the data package.** `EMCEE_EDIT_FIELDS` lists each offered field with its label, kind (`text`, `multiline`, `url`) and limit, so the mobile app can offer the same form. Limits: names and alias 100, short description 1000, bio 10000, links 500.
- **Validation before sending.** `validateEmceeEdit` returns `empty`, `unchanged`, `too_long`, `not_a_link` or `ok`; `submitEmceeEdit` runs it, needs a token (`captcha_unavailable` without one) and maps failures like `submitLineCorrection`: 401 unauthorized, 429 rate limited, 400 captcha failed or invalid, anything else network error.
- **No removals.** The service needs non-empty content and the admin cannot approve an empty suggestion, so clearing a detail is not offered.
- **Bio prefill.** The profile shows the bio, falling back to the short description. The Bio field prefills with the stored bio only, so the admin compares like with like.
- **Hometown left out.** Its value is `[{ city, province }]` and the admin derives the region from a province list that only the admin has; free text would fail on approve.
- **Success stays in the dialog.** It shows "Sent for review" with a link to `/account/settings`, rather than a toast, so the person knows where to follow it.

## Risks / Trade-offs

- No check for an identical pending suggestion; the hourly limits cap repeats. Admins reject duplicates.
- The suggested link is not checked for reachability; the admin opens it before approving.
