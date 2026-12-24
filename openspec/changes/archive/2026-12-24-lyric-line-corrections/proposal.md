# Proposal

## Why

The old site let listeners fix a wrong bar from the transcript and have an admin approve it. The rebuild took that control out on 2026-12-06 (`battle-watch-mode`: "No unsaved line corrections") because nothing stored the suggestion. The only thing blocking it was reCAPTCHA: the website has none, and adding one needs a new third-party service and env var. Feedback already needs a signed-in account, and the database already enforces per-user and per-IP limits. That is enough of a gate for corrections, so the feature can come back without reCAPTCHA.

## What Changes

- Website, watch mode and the battle page transcript: every lyric line gets a "Suggest correction" control. It opens a form showing the current line and a field for the fix.
- Signed-out visitors can open the form and type in it, but the submit button reads "Sign in to submit" and opens sign-in. The draft is kept, so once they sign in they can send it.
- Signed-in users send the correction. They see a "Sent for review" confirmation, and the line is marked "Pending review" for them for the rest of the visit.
- The `submit` edge function accepts a `verse` feedback whose content is the line correction (`lineId`, `lineUid`, original text, suggested text). It checks that the line exists and still reads the original text, refuses an unchanged or empty suggestion, and refuses a second pending correction of the same line by the same user. **BREAKING (internal):** feedback no longer needs a reCAPTCHA token; contact messages still do.
- New admin-only SQL function `approve_line_correction(feedback_id)`. In one transaction it replaces the line's text in `battles.verses`, drops that line's rhyme tags (their offsets no longer fit), bumps `verses_revision` and marks the feedback approved. It refuses if the line has changed since the suggestion was made.
- Admin console: the Feedbacks modal shows verse feedback (battle, timestamp, current vs suggested line as a diff) with "Approve and apply". Rejecting works as it does today.
- Copy that says corrections are emailed (the footer "Submissions & contact" dialog, the sign-in dialog) changes back to saying they are sent from the transcript.

Out of scope: suggesting edits to emcee, league or venue details from the website (the backend already accepts these; that is a separate change); reCAPTCHA; corrections in the mobile app.

## Capabilities

### New Capabilities

- `lyric-corrections`: how a visitor suggests a fix to one lyric line on the website, and what they see before and after sending it.

### Modified Capabilities

- `feedback-and-contact`: reCAPTCHA becomes contact-only; content feedback defines the `verse` line correction and its checks; reviewing feedback covers approving a line correction.
- `battle-watch-mode`: removes "No unsaved line corrections".

## Impact

- `supabase/`: new migration (`approve_line_correction`, plus a partial index for pending verse feedback per user), `functions/submit/index.ts`, `CLAUDE.md`, `CHANGELOG.md`. A check in `tools/src/migration-checks/line-corrections.mjs`. The migration and the `submit` function both need deploying.
- `packages/data`: `submitLineCorrection` plus its result type and tests.
- `apps/web`: watch sidebar line row and correction panel, battle page lyrics panel and correction drawer, a shared sign-in prompt store used by `AppShell`, copy changes, `CLAUDE.md`, `CHANGELOG.md`.
- `apps/admin`: `FeedbackModal` verse branch, `api/feedbacks.ts` approve call, `CHANGELOG.md`.
