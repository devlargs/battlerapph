# Tasks

## 1. Edge function

- [x] 1.1 `submit`: feedback requires `recaptchaToken` and `requireCaptcha` after the limits and the line check; update `supabase/CLAUDE.md` and `supabase/CHANGELOG.md`. Verify by review against the spec (no Deno here).

## 2. Data package

- [x] 2.1 `submitLineCorrection` takes `recaptchaToken` (sent as `recaptchaToken`), maps a 400 "Captcha check failed…" to `captcha_failed`, and returns `captcha_unavailable` without a request when the token is empty. Verify with `npm run test -w @battlerapph/data`.

## 3. Website

- [x] 3.1 `lib/recaptcha.ts` (lazy v3 loader, `execute` with action `line_correction`), `VITE_RECAPTCHA_SITE_KEY` in `lib/env.ts` and `.env.example`, CSP hosts in `lib/security-headers.ts` with its test updated; the correction hook passes the token. Verify with web typecheck and tests.
- [x] 3.2 `apps/web/CLAUDE.md` (environment table, corrections note) and `apps/web/CHANGELOG.md`.

## 4. Integration

- [x] 4.1 Root `npm run test`, `npm run typecheck` and `npm run lint` pass.

## Workflow follow-up

- Deploy `submit` only after `RECAPTCHA_SECRET_KEY` is set on the project and `VITE_RECAPTCHA_SITE_KEY` on the Railway web services; until then the deployed function keeps accepting feedback without a token.
- Archive the change and commit to `staging`.
