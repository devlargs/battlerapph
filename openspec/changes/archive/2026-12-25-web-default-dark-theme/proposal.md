# Proposal

## Why

The site is designed dark first, but a visitor who has never picked a theme gets light whenever their device is set to light. The owner wants every first visit to open in dark.

## What Changes

- With no saved theme choice, the website opens in dark, whatever the device preference is. Today it follows the device and only falls back to dark.
- Following the device stays available: "System" in account settings becomes a choice that is saved like Light and Dark, instead of meaning "nothing saved".
- With nothing saved, account settings shows Dark as the selected option.
- Visitors who never picked a theme and whose device is set to light will see the site turn dark on their next visit. Saved Light and Dark choices are untouched.
- The watch-mode sidebar theme (its own setting, default light) is not changed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `site-navigation`: the "Theme toggle" requirement's default changes from the device preference to dark.
- `user-accounts`: the "Account settings page" requirement now says System is a saved choice and Dark is selected when nothing is saved.

## Impact

- `apps/web/src/hooks/use-theme.ts`, `apps/web/src/lib/theme-bootstrap.ts`, a new pure helper with a test in `apps/web/src/lib`.
- `apps/web/CHANGELOG.md`.
- No database, dependency or environment changes.
