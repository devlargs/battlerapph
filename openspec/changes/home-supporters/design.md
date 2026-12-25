# Design

## Context

No supporters data exists anywhere. The commented-out markup (section 10, right half of `apps/web/src/components/Home.tsx`) expects name, amount, message. The footer in `apps/web/src/components/AppShell.tsx` and the commented panel both link to `https://ko-fi.com`. Admin CRUD pages follow the existing pattern in `apps/admin/src/pages/*` with an `src/api` module per table; content tables use `<prefix>_<uuid>` ids, `created_by`/`updated_by` triggers and the admin-write / superadmin-delete RLS rule.

## Goals / Non-Goals

**Goals:**
- Real, admin-curated supporters on the home page with no new third-party service or environment variable.

**Non-Goals:**
- Ko-fi webhook or any automatic import (needs owner approval; see proposal).
- Showing total funds raised, goals or progress bars.
- Linking supporters to site accounts.

## Decisions

- **Manual entry over webhook.** The owner's rule is no third-party additions or new env vars without permission. Manual entry ships now; the table keeps `amount`, `currency`, `message`, `supported_on` so a later Ko-fi webhook can insert rows unchanged (it would add an optional unique `external_id` column).
- **Schema.** `public.supporters (id text pk default prefixed_id('sup'), name text not null check length 1..80, amount numeric(10,2) check (amount > 0), currency char(3), message text check length <= 500, supported_on date not null default current_date, is_visible boolean not null default true, created_by/updated_by/created_at/updated_at as other content tables)`, with `check ((amount is null) = (currency is null))` and an index on `(supported_on desc) where is_visible`.
- **RLS.** `select` for `anon, authenticated` using `is_visible or is_admin()`; insert/update for admins; delete for superadmins, reusing the existing role helper functions.
- **Public read.** Plain table select from `packages/data` (`recentSupporters(limit)`: visible, order by `supported_on desc, created_at desc`, limit 4) rather than an RPC, since RLS already limits it to visible rows and columns are all public.
- **Amount display.** `Intl.NumberFormat` with the stored currency, in `@battlerapph/utils` so the mobile app can reuse it.
- **Ko-fi URL.** A single constant in `apps/web/src/config/site.ts` used by the footer and the panel. It is public, so no env var. Value: `https://ko-fi.com/battlerapph` (`KOFI_URL`).
- **Layout.** Until `home-top-contributors` ships, the panel takes the full width; when both ship they share the original two-column row.

## Risks / Trade-offs

- Manual entry can lag behind real donations. Acceptable for the current volume; revisit with the webhook.
- Showing donor names and messages publicly: admins decide what to record and can hide any entry; recording someone should follow Ko-fi's own "public" choice by the donor.
