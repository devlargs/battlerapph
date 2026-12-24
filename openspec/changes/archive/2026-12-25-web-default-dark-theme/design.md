# Design

## Context

The theme lives in `localStorage` under `brph.theme`. Only `light` and `dark` are ever written; a missing value means "System", which both the inline bootstrap script (`theme-bootstrap.ts`, runs before first paint) and `use-theme.ts` resolve through `prefers-color-scheme`. The server always renders `data-theme="dark"`.

## Goals / Non-Goals

**Goals:**
- Missing or unknown stored value resolves to dark in both the bootstrap script and the hook.
- System remains selectable and survives a reload.

**Non-Goals:**
- The watch-mode sidebar theme.
- Syncing the theme to the account.
- Any visual redesign of the toggle or the settings page.

## Decisions

- **Store `system` explicitly.** `brph.theme` accepts `system`, `light` or `dark`; anything else, including nothing, reads as `dark`. Alternative considered: dropping System altogether. Rejected because the settings page already offers it and it costs one extra stored value.
- **One pure parser.** `parseThemePreference(raw)` in `apps/web/src/lib/theme.ts` holds the rule and is unit tested; the hook uses it. The bootstrap script is a string that cannot import it, so it repeats the rule inline and a test runs the script against a fake `localStorage` and `matchMedia` to keep the two in step.
- **No migration of stored values.** Visitors with nothing stored move from "follow device" to dark. That is the requested behaviour.

## Risks / Trade-offs

- Visitors on light devices who never picked a theme see the site change to dark → they can switch back with the header toggle, which saves the choice.
