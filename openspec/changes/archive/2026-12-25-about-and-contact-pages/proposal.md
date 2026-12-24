# Proposal

## Why

Issue #50: nothing on the site says what Battle Rap PH is, where its transcripts come from or how they are corrected; the only "About" is a two-sentence dialog no search engine can read. The contact form is a dialog too, so nothing can link to it. The legal pages show no date, carry none in the sitemap and are rendered on every request.

## What Changes

- New `/about` page: what the archive is, who maintains it, how transcripts are made and corrected, its relation to the leagues, takedowns and contact.
- New `/contact` page with the contact form.
- The footer links to both. **The About and Submissions dialogs are removed.** This conflicts with the current `site-navigation` spec, which requires the dialogs; the issue asks for addresses instead.
- Both legal pages show "Last updated <date>", and the sitemap uses the same date.
- `/about`, `/privacy` and `/terms` are cached for a day, `/contact` for 15 minutes.
- Breadcrumbs in structured data on all four pages; the organisation data points at `/about` and `/contact`.

Out of scope: script size (#35) and compression (#32), both already done; changing the text of the legal pages; the mobile app's own About and Submissions screens.

## Capabilities

### New Capabilities

- `about-page`: what the About page says and links to.

### Modified Capabilities

- `legal-pages`: last-updated date and caching.
- `site-navigation`: footer links replace the dialogs.
- `seo-and-sitemap`: sitemap entries, breadcrumbs, organisation data.
- `feedback-and-contact`: the contact form's own page.

## Impact

- `apps/web` only: two routes, the footer, legal constants, route rules, sitemap and structured data.
- No migration, dependency or environment variable.
