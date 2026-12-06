# Proposal

> **Parked on 2026-12-06. Read this first when you pick it up.**
>
> This is phase **C** of the mobile app, the last step to parity with the
> public website. It needs phase **A** (a read-only Expo app with watch mode
> and lyrics) and phase **B** (the change `mobile-app-accounts`: sign-in and a
> session on the device) to have shipped.
>
> Only `proposal.md` and the spec exist so far. `design.md` and `tasks.md` were
> left out on purpose, because they depend on choices A and B make. Write them
> when you start C, and work through the open questions below first.
>
> Scope note: verse editing, rhyme tagging and battle judging are admin-console
> features (`verse-editing`, `battle-judging`), not website features, so they
> are not part of this change. The only thing a signed-in fan can add on the
> website is line annotations, so that is all C covers.

## Why

On the website, signed-in fans can explain a lyric line or a phrase in it while they watch a battle, and fix or remove their own explanations. Phone users are the ones most likely to be watching, but after A and B they can only read annotations. Bringing annotation writing to the app finishes the app's parity with the website.

## What Changes

- In the app's watch mode, each lyric line lists its annotations: the annotated phrase (or "Whole line"), the explanation, and the author's username. If A already shows them, this change only adds the actions below.
- A signed-in user can annotate a whole line, or a phrase in it, from watch mode.
- A signed-in user can edit or delete their own annotations, and an admin can edit or delete any annotation. These actions are not shown to anyone else.
- A signed-out user who tries to annotate is offered the app's sign-in (from B) instead of the website's "Log in on battlerapph.com" message. After signing in they come back to the same line.
- The server-side rules in `line-annotations` apply unchanged: explanations of 1 to 1000 characters, the span must lie within a real line, 30 annotations per rolling hour and 500 in total for ordinary users, and only the author or an admin can change one. The app shows the same messages when these rules refuse a save.
- No database or permission changes.

## Capabilities

### New Capabilities

- `mobile-contributions`: what a signed-in user can add to or change in Battle Rap PH content from the mobile app (today, line annotations), and how the app reports refusals.

### Modified Capabilities

None. `line-annotations` keeps describing the server rules and the website. The app's behaviour lives in `mobile-contributions`.

## Impact

- The mobile app's watch-mode lyric view gets an annotation sheet (list, add, edit, delete) and a way to select a phrase in a line.
- The shared data layer, if A extracts one, gains the annotation calls the website already has (`apps/web/src/services/supabase/annotations.ts`).
- No new Supabase objects, edge functions or environment variables.

## Open questions before building

1. **Picking a phrase on a phone.** The website matches typed text (the first case-insensitive match). On a touchscreen, tapping words or dragging across them may feel better, but the stored span must still lie within the line. Decide in `design.md`, and keep typed text as a fallback.
2. **Offline or flaky connection.** The spec keeps the typed explanation in the form when a save fails, so the user can retry by hand. Should the app also queue saves and retry them automatically? That adds ordering and conflict cases, so it is left out for now.
3. **Moderation reach.** Store review may ask how user-written content is reported and removed. Admins can already delete any annotation. Decide whether the app needs a "Report" action, which would need new server work and its own spec.
4. **Content feedback.** The `submit` edge function accepts content feedback from signed-in users, but no client offers it yet. If it is wanted in the app, write a separate change, because reCAPTCHA needs a native-app solution.
