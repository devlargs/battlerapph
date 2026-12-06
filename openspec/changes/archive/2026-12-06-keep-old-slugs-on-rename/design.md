# Design

## Context

Slugs are set by the `sync_slug` trigger (migration `20261202000000_core_schema.sql`), which recomputes the slug only when the source column changes. The `web_*_detail` functions match `id = h or slug = h`. The site's detail and watch loaders call them and throw `notFound()` on null. Migrations are append-only.

## Goals / Non-Goals

**Goals:**
- Every address that worked before a rename keeps working.
- One canonical address per record.

**Non-Goals:**
- Recovering slugs from renames made before this change (there is no record of them).
- Former slugs in the sitemap: it lists current addresses only.

## Decisions

- **One generic table, `slug_history (table_name, record_id, slug, replaced_at)`**, with primary key `(table_name, slug)`, filled by a trigger on every slugged table. This covers leagues and others for free when their pages arrive. Per-table columns or arrays were rejected because they need a schema change per table.
- **Re-pointing a former slug.** If two records in turn give up the same slug, the newest owner replaces the row (upsert on the key). A record renamed back to a former slug has that history row deleted.
- **Lookup order: id, then current slug, then former slug.** A current slug always beats a former one, so a new record can take a freed-up name.
- **The database returns the record; the site decides to redirect.** The site compares the address handle with the returned id and slug, and redirects (301) when the handle is neither. Returning a "moved" marker from SQL was rejected; the site already has what it needs.
- **RLS:** `slug_history` is readable by anyone, like the content tables, and written only by the trigger. Rows for deleted records are removed by an after-delete trigger, so a lookup never resolves to a missing record.

## Risks / Trade-offs

- [A former slug of a deleted record could later belong to nothing] → Removed with the record by the delete trigger.
- [Redirect loops] → A redirect only happens when the handle is neither the id nor the current slug, and its target is the current slug, so it cannot loop.
- [Cached pages at the old address] → Detail pages are cached for up to 15 minutes (`swr` route rules), so an old address can show the old page that long after a rename before it starts redirecting.
- [Query string lost in the redirect] → The `swr` route rules drop the query string before the page renders. The battle rule now lets `t` through (`cache.allowQuery`) so `?t=` survives the redirect; other query values on detail pages are not used by the server and are not carried.

## Migration Plan

1. Push the migration (`npx supabase db push`). Old site builds keep working: the functions' signatures are unchanged.
2. Deploy the site with the redirect.
3. Rollback: a follow-up migration restoring the previous lookup functions; the history table can stay.
