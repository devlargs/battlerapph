# Tasks

## 1. Theme default

- [ ] 1.1 Add `parseThemePreference` in `apps/web/src/lib/theme.ts` (`system`, `light`, `dark` kept; anything else is `dark`) with a unit test
- [ ] 1.2 Use it in `apps/web/src/hooks/use-theme.ts`: read through the parser, save `system` explicitly, server snapshot `dark`
- [ ] 1.3 Update `THEME_BOOTSTRAP` so only a stored `system` consults the device, and test the script for no value, `system`, `light` and a blocked `localStorage`

## 2. Wrap up

- [ ] 2.1 Add a line under `## [Unreleased]` in `apps/web/CHANGELOG.md`
- [ ] 2.2 Run the web tests and typecheck
