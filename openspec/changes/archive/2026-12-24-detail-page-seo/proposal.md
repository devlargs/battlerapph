# Proposal

## Why

battlerapph.com is live and indexable, but it ranks behind battlebarsph.com
for searches such as "<emcee> fliptop", "<a> vs <b>" and "isabuhay 2024
bracket". A check of both sites on 2026-12-24 showed three gaps on our side:

- No tournament bracket page and not `/tournaments` itself is in the sitemap.
  The competitor lists all 21 of its bracket pages.
- Our search snippets are generic ("Every battle from X…", "Battle rap events
  held at Y…"). The competitor's snippets carry facts people search for: who
  won, the judges' score, the date and how many battles were on the card.
- Titles leave out the league ("FlipTop") on emcee and event pages, though
  that is the word people type.

Our structured data is already richer than the competitor's. It can still
carry more: social profiles and leagues for emcees, view counts for battles,
and a venue's events.

## What Changes

- **Sitemap**: add a tournaments sitemap (`/sitemaps/tournaments.xml`, one
  address per tournament) and list `/tournaments` in the pages sitemap.
- **Emcee page**: the title names the league the emcee battles in most. The
  description adds the win–loss record. The page is described as a profile
  page whose person lists their leagues.
- **Battle page**: the description says who won and the judges' score when
  the result is recorded. The video description carries the view count, the
  language (Filipino) and links to each emcee's page.
- **Event page**: the title leads with the league. The description gives the
  full date, the venue, the number of battles and the first match-ups. The
  event structured data gains a description and an end date.
- **Venue page**: the title adds the province. The description gives how many
  events were held there, the years they span and the latest event names. The
  place structured data lists its events.
- **Tournaments page**: the description counts the tournaments and names the
  latest champion. The page gains breadcrumbs and a list of every tournament
  page in its structured data. A tournament page's description names the
  champion once the bracket is complete.
- **Every page**: link previews state the locale `en_PH`, and the organisation
  data carries the site logo.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `seo-and-sitemap`: the sitemap requirement adds tournaments and
  `/tournaments`. The structured data requirement adds the new fields. New
  requirements cover what each detail page's title and description say, and
  the preview locale.

## Impact

- `supabase/supabase/migrations`: a new migration that adds `tournaments` to
  `web_sitemap_rows` and `web_sitemap_index`, with a check in
  `tools/src/migration-checks/web.mjs`. Applied to the remote project.
- `apps/web/src/lib/seo/*` (sitemap kinds, head tags, JSON-LD, page copy
  builders, with tests). The route `head`/`loader` code for emcees, battles,
  events, locations and tournaments.
- No new dependencies, no new environment variables and no visible page
  layout changes.
- Not covered here (it needs the owner's accounts): submitting the sitemap in
  Google Search Console, and getting backlinks.
