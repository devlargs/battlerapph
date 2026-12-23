# Design

## Context

`AccountSettings.tsx` reads and writes `localStorage['hideResults']`; nothing else in the web app reads it. `profiles` already allows the owner to update their own row (`profiles: update own or superadmin`), with `profiles_guard_update` blocking only id, role, email and sign-in method changes. The signed-in profile is loaded by `fetchOwnProfile` into `useAuthStore`.

## Goals / Non-Goals

**Goals:** the switch actually hides results on battle pages; the choice follows a signed-in user across devices and to the mobile app.

**Non-Goals:** per-battle "already watched" tracking, hiding records on emcee pages or result badges in lists.

## Decisions

- **Storage.** `alter table public.profiles add column hide_results boolean not null default false`. The existing own-row update policy and guard already allow it; no new policy.
- **Single source in the app.** `use-hide-results` returns `{ hideResults, setHideResults }`: the profile value when signed in, the localStorage value otherwise (same `hideResults` key, so existing choices carry over). Setting it while signed in updates the profile optimistically and refreshes the store.
- **Sign-in merge.** If the browser value is `true` and the account value is `false`, set the account to `true` once, then clear the browser key. Turning spoilers off is never pushed automatically, so a stray browser state cannot reveal results.
- **Masking.** In `BattleDetail.tsx`, when `hideResults` is on and the visitor has not revealed this battle, the Community tab shows the corner buttons but no counts, percentages or bar; the Judges tab shows the judges' names only, with picks and comments hidden; both show one "Reveal results" button. Reveal state is component state keyed by battle id and resets when leaving the page. The visitor's own vote and scorecard are not results and stay visible.
- **SSR.** SSR has no session, so the first paint for a signed-in user uses the browser key, which the settings page keeps in step with the account on every change; the account value then takes over after hydration. This avoids a flash of results for users who set it on this device.

## Risks / Trade-offs

- A signed-in user who turned spoilers on only on another device may see results on first paint on a new device before hydration. Acceptable; the browser key is written on sign-in from the account value to keep later visits correct.
