# Design

## Context

See proposal.md for why. Content tables follow one pattern: `prefixed_id('<prefix>')` ids, slug and `created_by`/`updated_by` set by triggers, old slugs kept for redirects, anyone reads, admins write, superadmins delete. The `techniques` catalog (`tch`) exists with a name and slug only, and is used by emcee techniques and verse groups; it is empty in the remote project today. Public lyrics are not bulk-readable, so trivia must not become a back door to lyric text.

## Goals / Non-Goals

**Goals:** a small admin-curated content type, published on SSR pages that index well.

**Non-Goals:** a link to an exact lyric line (line uids change when verses are re-saved), visitor submissions, rich text.

## Decisions

- **Figure of speech = Techniques catalog.** Wordplay, Metaphor, Simile and the rest are the techniques admins already tag on emcees and verse groups. One list avoids two near-identical catalogs. Alternative: a new `trivia_types` enum or table, rejected because it would duplicate techniques and drift. Adds `techniques.description text check (length <= 500)`.
- **Schema.** `public.trivia_entries (id text pk default prefixed_id('trv'), title, slug unique, technique_id text not null references techniques on delete restrict, example, explanation, battle_id text references battles on delete set null, emcee_id text references emcees on delete set null, round_number int check (> 0), is_published bool default false, published_at timestamptz, created_by, updated_by, created_at, updated_at)` with length checks matching the spec. Hooked into the existing slug, former-slug, author-stamp and `touch_updated_at` triggers.
- **Emcee in battle.** A trigger refuses an emcee who is not a participant of the named battle (when both are set). Round number is not checked against the battle's rounds; it is a label.
- **Published date.** A trigger sets `published_at = now()` when `is_published` turns true and `published_at` is null; clients cannot set it.
- **RLS.** Select: `is_published or is_admin()`. Insert/update: `is_admin()`. Delete: `is_superadmin()`. The example is admin-typed text, not read from verse lines, so the lyric read limits are unaffected.
- **Reads.** Plain PostgREST selects through `@battlerapph/data` (`fetchTriviaList({ type, page })`, `fetchTriviaEntry(idOrSlug)`, `fetchTriviaTypes()`) with embedded technique, battle and emcee names; no RPC needed. Index `(is_published, published_at desc)` and `(technique_id)`.
- **Web.** Routes `/trivia` (search param `type`, `page`) and `/trivia/$slug`, prefetched in loaders for SSR, using the existing list, pagination, not-found and metadata helpers. Former slugs redirect like other content.
- **Admin.** `src/pages/Trivia` following the Techniques/Events list and form pattern via its own `src/api`; battle picker reuses the existing battle search; emcee options come from the chosen battle's participants.

## Risks / Trade-offs

- [Techniques mean "styles" for some admins, not figures of speech] → the description field makes each one explicit; renaming the admin label to "Techniques / figures of speech" is cheap if needed.
- [Long example quotes reproduce lyrics] → the 1000-character cap keeps examples to a few lines.
- [Empty page at launch] → the header link can wait until a few entries are published; the page shows "No trivia yet" meanwhile.

## Migration Plan

One forward migration, applied with `npx supabase db push` from `supabase/`. Rollback is a new migration dropping the table and column; no existing data changes.
