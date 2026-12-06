# Proposal

> **Parked on 2026-12-06. Read this first when you pick it up.**
>
> This is phase **B** of the mobile app. Phase **A** (a read-only Expo app for
> Android and iOS: home, battles, watch mode, emcees, events, locations, stats
> and search, with no sign-in) must ship first. B builds on A's screens, data
> layer and release pipeline. Phase **C** is the change
> `mobile-app-contributions`, which needs this one.
>
> Also needs, shipped first: `shared-data-package` (the data layer A uses),
> `apple-sign-in` (Apple on the website) and `account-deletion` (the
> server-side delete the app calls).
>
> Only `proposal.md` and the spec exist so far. `design.md` and `tasks.md` were
> left out on purpose, because they depend on choices A makes. Write them when
> you start B (for example with `/openspec-propose` or
> `/openspec-update-change`), and work through the open questions below first.

## Why

Phase A lets fans browse and watch battles on their phones without an account. The website lets people create an account, sign in with email, Google or Apple, keep a site theme, and delete their account. Without the same in the app, a fan who has an account on the website has to switch to a browser for anything personal, and phase C (annotating lines from the app) cannot start, because every write needs a signed-in user.

## What Changes

- Sign in with email and password inside the app.
- Create an account inside the app, with the same fields and rules as the website: first name, last name, username, email, a password of at least 8 characters, and a matching confirmation. There is no email confirmation step, and a taken username falls back to a generated one.
- Sign in or sign up with Google, and with Apple on iOS (Apple requires it when Google is offered). Afterwards the app opens again on the screen the user started from.
- Stay signed in across app restarts, with the session kept in the device's secure storage, until the user signs out.
- Sign out.
- Delete the account from inside the app, as both stores require. The app uses the same confirmation and server-side delete as the website (`account-deletion`).
- An account screen showing who is signed in, plus the theme choice (System, Light, Dark). The theme choice is also available to signed-out users.
- No database or permission changes. The app uses the same Supabase Auth project, profiles table and rules as the website. An account made in either place works in both.

## Capabilities

### New Capabilities

- `mobile-accounts`: how people sign up, sign in, stay signed in and sign out in the Battle Rap PH mobile app, and what the app shows about the signed-in user.

### Modified Capabilities

None. The server-side account rules in `user-accounts` (generated usernames, the `user` role on sign-up, profile ownership, the 8-character minimum password) apply to the app unchanged.

## Impact

- The mobile app from phase A gets new sign-in, sign-up and account screens, plus a header or tab entry that changes with sign-in state.
- Supabase Auth needs the app's deep-link redirect URL(s) on its redirect allow-list. Google Cloud may also need Android and iOS OAuth client ids if native Google sign-in is used. The iOS app needs the Sign in with Apple capability, and the Supabase Apple provider needs the app's bundle id.
- `@battlerapph/data` (from `shared-data-package`) already has the auth and delete calls. The app only adds its client setup with secure session storage.
- New app dependencies for secure session storage, the Google sign-in flow and native Apple sign-in.

## Open questions before building

1. **Google sign-in flow.** The options are a browser redirect (`signInWithOAuth` plus an in-app browser and a deep link back) or native Google sign-in (an id token passed to `signInWithIdToken`). Native feels better but needs per-platform OAuth clients. Decide in `design.md`.
2. **Profile editing.** The website's settings page only offers the theme. Should the app let users change their username or name, which the database already allows?
3. **Contact form and content feedback.** The `submit` edge function supports both, but neither the website nor this change has a form for them, and reCAPTCHA does not run in a native app without extra work. Leave them out unless that changes.

## Decided

- 2026-12-06: offer Sign in with Apple on iOS, and on the website too (`apple-sign-in`), so Apple accounts with hidden emails work everywhere.
- 2026-12-06: in-app account deletion follows `account-deletion`: confirm by typing the username; annotations are deleted; feedback is kept but anonymised; admins and superadmins cannot delete themselves.
