# Proposal

## Why

The home page has a "Support the archive" panel that is commented out because it lists made-up Ko-fi donors from the placeholder array `KOFI_DONORS` in `apps/web/src/data.ts`, and its button (like the footer's) points at the bare `https://ko-fi.com` instead of the archive's own page. There is no supporters data in Supabase at all.

## What Changes

- New `supporters` table in Supabase: name, optional amount and currency, optional message, the date of support and a visible flag. Anyone can read visible rows; only admins can add, edit or hide them, and only superadmins can delete.
- New "Supporters" page in the admin console to record supporters by hand (copied from Ko-fi notifications or other channels).
- The home page shows a "Support the archive" panel with the 4 most recent visible supporters and a "Support on Ko-fi" button. The panel is shown even with no supporters yet, with a "Be the first to support the archive" line instead of the list.
- The Ko-fi button on the home page and in the footer points at the archive's real Ko-fi page.
- Removes `KOFI_DONORS` and the `KofiDonor` type from the web app's placeholder data.
- **Not included:** automatic import from Ko-fi. That needs a Ko-fi webhook, an edge function and a new secret, which is a third-party addition that needs the owner's approval first. The table is shaped so a webhook can fill it later without a schema change.

## Capabilities

### New Capabilities

- `supporter-management`: recording, editing, hiding and deleting supporters in the admin console, and who may read them.

### Modified Capabilities

- `home-page`: adds the "Support the archive" requirement.

## Impact

- `supabase/`: one migration (table, RLS, grants, id prefix `sup`), a check in `tools/src/migration-checks/`, `supabase/CHANGELOG.md`.
- `packages/data`: public query and query option for recent supporters.
- `apps/admin`: new Supporters page under `src/pages/Supporters`, its `src/api` module, navigation entry, `CHANGELOG.md`.
- `apps/web`: `Home.tsx`, home route loader, `AppShell.tsx` (footer link), `data.ts`, `types.ts`, `CHANGELOG.md`.
- **Open question for the owner:** the archive's Ko-fi page URL. Implementation is blocked on it.
