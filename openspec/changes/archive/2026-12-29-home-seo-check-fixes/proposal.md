# Proposal

## Why

Three SEO checkers were run on the live home page (2026-12-29). Checked against the page's HTML and the code, these findings are real:

- **Title too long, with repeated words.** Live it is 63 characters. The title waiting on `staging` is 61, still over the 60 the checkers ask for, and says "Battle Rap" twice.
- **Too little text.** 419 to 529 words, depending on the checker; they ask for about 800. The page is mostly names and numbers and never explains what a visitor can do with the archive.
- **45 headings for that little text.** Every battle, emcee, event and venue name in the previews is a heading.
- **Featured battle picture has no alt text**, in both places it is shown.

Not problems in the code, so not changed:

- "Missing character encoding": the page declares UTF-8 in the first tag of its head and in the `content-type` header. The checker does not recognise the `charSet` spelling React writes; HTML attribute names ignore case.
- Repeated link texts: an emcee or league named in several battles links to the same page each time, which is correct.
- Cache lifetimes: the site's own scripts and stored pictures are kept for a year. YouTube sets the two hours on its thumbnails.
- Render-blocking stylesheet: about 0.1 s, on a page that scores 100.
- Backlinks, domain authority, news and Wikipedia mentions: these come from other sites.
- Social profiles: the archive's own profile addresses are needed from the owner.

## What Changes

- Home and fallback title becomes "Battle Rap PH (Philippines) | FlipTop, Motus & More Lyrics" (58 characters, no repeated word). **This changes an earlier decision**: the exact phrase "Battle Rap Philippines" leaves the title. It stays in the description, the opening paragraph, the footer and the structured data's alternate names.
- New "Inside the archive" section on the home page, in the server's HTML: what a rap battle is here, reading lyrics, emcee records, events and tournaments, and corrections, with links to those pages.
- Emcee, event and venue names in the home previews stay links but stop being headings. Battle names stay headings.
- The featured battle's picture gets the usual "<battle name> thumbnail" alt text.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `seo-and-sitemap`: "Brand search signals" (new title).
- `home-page`: new "Archive guide" and "Home page headings" requirements.
- `content-images`: "Content images have alt text" (featured battle picture).

## Impact

- `apps/web`: `config/site.ts`, `public/manifest.json`, `components/Home.tsx`, new `components/ArchiveGuide.tsx`, tests, `CHANGELOG.md`.
- No migration, dependency or environment variable.
