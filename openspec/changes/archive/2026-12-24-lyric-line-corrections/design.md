# Design

## Context

- `feedbacks` (page enum already has `verse`), the `submit` edge function, the per-user and per-IP limits, and the admin Feedbacks page all exist. Verse feedback reaches the admin today but the modal says "will be implemented later".
- `battles.verses` (jsonb, camelCase `{ id, uid, timestamp, speaker, text, roundNumber }`) is the source of truth. `battles_sync_lines` rebuilds `battle_lines` and the word index whenever `verses` changes. Clients cannot read `verses`.
- `rhyme_tags` is a jsonb array `{ id, lineId, syllables[{start,end,…}] }`, keyed by line id. Annotations store UTF-16 offsets into the line.
- The website has no reCAPTCHA; `apps/web/CLAUDE.md` names that as the only reason corrections were not offered.
- Watch mode renders `AuthOverlay` inside `AppShell`, but its open state is local to `AppShell`.
- Two unused correction UIs already exist: `battle-lyrics/LineCorrectionDrawer.tsx`, and the watch-sidebar CSS (`.battlerap-correction-*`) of the removed `LineCorrectionPanel`.

## Goals / Non-Goals

**Goals:** store and review single-line text fixes end to end; keep the database the authority on whether the line still matches.

**Non-Goals:** timestamp or speaker corrections, multi-line edits, emcee/league/venue suggestions on the website, a persistent "my pending corrections" list across visits.

## Decisions

1. **Content is JSON in the existing `content` column, page `verse`.** No schema change to `feedbacks`, and the admin list, filters, limits and top-contributors count keep working. Alternative: a new `line_corrections` table. Rejected because it duplicates the inbox, the limits and the review flow.
2. **Drop reCAPTCHA for feedback, keep it for contact.** Feedback already needs a session, and `submissions_guard` caps it at 10 an hour per user and 30 per IP. Adding Google reCAPTCHA to the site means a new third-party script, a CSP change and a `VITE_` key, which needs the owner's sign-off. `optionalString('recaptchaToken')` is still read; if one is sent, it is ignored.
3. **The edge function checks the line against the stored text** (service role reads `battles.verses`) and refuses stale or duplicate pending corrections. The duplicate check is a `feedbacks` query on `(created_by, page='verse', page_id, status='pending')`, filtered in code on `content::jsonb->>'lineId'`. It is backed by the existing `feedbacks_creator_idx`, so no new index is needed.
4. **Approval is one SQL function, `approve_line_correction(p_feedback_id text) returns integer`.** It is `security invoker` with an explicit `is_admin()` check, so RLS still applies. It locks the feedback and the battle rows, finds the line by uid (falling back to id), compares its text with `original`, rewrites the element with `jsonb_set`, filters `rhyme_tags` for that line id, bumps `verses_revision`, sets the feedback `approved` and returns the new revision. Errors start with stable keys: `line_correction_not_found`, `line_correction_not_pending`, `line_correction_stale`, `line_correction_invalid`, `line_correction_forbidden`. Alternative: reuse the admin's `saveBattleVerses` from the browser. Rejected because it is two round trips (save, then status) with no atomicity, and it re-sends every line.
5. **Annotations on the line are kept.** Their spans may no longer point at the intended words. The admin modal warns when the line has annotations; the existing span guard only fires on new writes, so existing rows stay readable (rendering already clamps out-of-range spans through `getAnnotationFragment`).
6. **Data layer**: `submitLineCorrection({ battleId, line, suggested })` in `packages/data/src/queries/feedback.ts` invokes `submit` and maps the response to `'ok' | 'unauthorized' | 'rate_limited' | 'stale' | 'duplicate' | 'invalid' | 'network_error'` by HTTP status and message key. Pure validation (`validateLineCorrection`, `LINE_CORRECTION_MAX_LENGTH`) lives beside it so web and mobile share it.
7. **Sign-in prompt**: a tiny zustand store `useAuthPrompt` (`open`, `show()`, `hide()`) replaces `AppShell`'s local `authOpen`, so the correction forms can open the same dialog in watch mode and on the battle page.
8. **UI**: restore a watch-sidebar `LineCorrectionPanel` (portal, sidebar theme, existing CSS) and a pen button next to the annotate button. On the battle page, add a small pen button at the end of each line row (visible on hover/focus on pointer devices, always visible on touch) that opens `LineCorrectionDrawer`. One hook, `useLineCorrections`, keeps both UIs consistent: it owns the pending ids and the send call. Visual work follows the Hallmark pass the owner asked for.

## Risks / Trade-offs

- [Spam from throwaway accounts without reCAPTCHA] → per-user and per-IP hourly limits, and admin rejection. Adding reCAPTCHA later is additive.
- [Approving changes the words an annotation pointed at] → the modal warns; the admin can fix or delete the annotation afterwards.
- [Approving removes that line's rhyme tags] → stated in the confirm dialog; the tags can be re-tagged in the verses editor.
- [Admin verse editor open while approving] → approval bumps `verses_revision`, so a stale editor save is refused with `battle_verses_stale` instead of overwriting the fix.

## Migration Plan

1. Push the migration (`approve_line_correction`).
2. Deploy `submit`.
3. Release web and admin. The old web build never sends verse feedback, so the order is safe. Rollback: redeploy the previous `submit`; the function is unused without the UI.
