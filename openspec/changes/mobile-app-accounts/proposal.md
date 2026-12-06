# Proposal

> **Parked on 2026-12-06. Read this first when you pick it up.**
>
> This is phase **B** of the mobile app. Phase **A** (a read-only Expo app for
> Android and iOS: home, battles, watch mode, emcees, events, locations, stats
> and search, with no sign-in) must ship first. B builds on A's screens, data
> layer and release pipeline. Phase **C** is the change
> `mobile-app-contributions`, which needs this one.
>
> Only `proposal.md` and the spec exist so far. `design.md` and `tasks.md` were
> left out on purpose, because they depend on choices A makes. Write them when
> you start B (for example with `/openspec-propose` or
> `/openspec-update-change`), and work through the open questions below first.

## Why

Phase A lets fans browse and watch battles on their phones without an account. The website already lets people create an account, sign in with email or Google, and keep a site theme. Without the same in the app, a fan who has an account on the website has to switch to a browser for anything personal, and phase C (annotating lines from the app) cannot start, because every write needs a signed-in user.

## What Changes

- Sign in with email and password inside the app.
- Create an account inside the app, with the same fields and rules as the website: first name, last name, username, email, a password of at least 8 characters, and a matching confirmation. There is no email confirmation step, and a taken username falls back to a generated one.
- Sign in or sign up with Google. Afterwards the app opens again on the screen the user started from.
- Stay signed in across app restarts, with the session kept in the device's secure storage, until the user signs out.
- Sign out.
- An account screen showing who is signed in, plus the theme choice (System, Light, Dark). The theme choice is also available to signed-out users.
- No database or permission changes. The app uses the same Supabase Auth project, profiles table and rules as the website. An account made in either place works in both.

## Capabilities

### New Capabilities

- `mobile-accounts`: how people sign up, sign in, stay signed in and sign out in the Battle Rap PH mobile app, and what the app shows about the signed-in user.

### Modified Capabilities

None. The server-side account rules in `user-accounts` (generated usernames, the `user` role on sign-up, profile ownership, the 8-character minimum password) apply to the app unchanged.

## Impact

- The mobile app from phase A gets new sign-in, sign-up and account screens, plus a header or tab entry that changes with sign-in state.
- Supabase Auth needs the app's deep-link redirect URL(s) on its redirect allow-list for Google sign-in. Google Cloud may also need Android and iOS OAuth client ids if native Google sign-in is used.
- The shared data layer, if A extracts one, gains the auth calls the website already has (`apps/web/src/services/supabase/auth.ts`). The website's own behaviour does not change.
- New app dependencies for secure session storage and the Google sign-in flow.

## Open questions before building

1. **Google sign-in flow.** The options are a browser redirect (`signInWithOAuth` plus an in-app browser and a deep link back) or native Google sign-in (an id token passed to `signInWithIdToken`). Native feels better but needs per-platform OAuth clients. Decide in `design.md`.
2. **App Store rule.** Apple requires "Sign in with Apple" when an iOS app offers another third-party sign-in such as Google. Either add Apple sign-in (a new Supabase provider), or launch iOS with email only and Google on Android.
3. **Account deletion.** Both stores require apps that create accounts to let users delete them from inside the app. The website has no such feature yet. It needs a server-side delete, likely an edge function, and a spec of its own.
4. **Profile editing.** The website's settings page only offers the theme. Should the app let users change their username or name, which the database already allows?
5. **Contact form and content feedback.** The `submit` edge function supports both, but neither the website nor this change has a form for them, and reCAPTCHA does not run in a native app without extra work. Leave them out unless that changes.
