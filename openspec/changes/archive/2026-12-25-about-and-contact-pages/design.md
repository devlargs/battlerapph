# Design

## Context

`AppShell` holds the About and Submissions dialogs. `LegalPage` renders both legal documents. `/contact` and `/about` are free addresses.

## Goals / Non-Goals

**Goals:** readable, linkable pages in the site's existing look.
**Non-Goals:** new visual language, live statistics on the About page (they would need the database and shorten its cache).

## Decisions

- **Pages replace the dialogs.** Keeping both would leave two copies of the text. The dialog code leaves the script every page loads. Alternative, `/about#contact` opening a dialog: rejected, a page works without scripts deciding what to show.
- **One text-page frame** shared by the legal, About and Contact pages, taken from `LegalPage`.
- **Dates are constants** next to the content they describe, read by both the page and the sitemap. The legal date is 2026-12-07, when the current text was published. The sitemap index entry for pages counts them too.
- **The contact form's fields stay disabled until the page's script runs.** Now that the form is in the server's HTML, sending it earlier would make the browser put the name, email and message in the address.
- **`/contact` is cached for 15 minutes, not a day**: a browser holding day-old HTML could ask for script files a new deploy removed, and the form needs them.
- **The organisation names `/about` as its main page and `/contact` as its contact point**; `/about` carries the same organisation node by identifier.
- **About text uses only what the site already states or does.** The owner has the final say on wording.
- `/about` and `/contact` follow maintenance mode like any other page.

## Risks / Trade-offs

- [A legal text edit without a new date] → The date sits in the same object as the text.
- [A day-old page after a deploy] → The server's cache is empty after each deploy; only a returning browser may show the previous version.
