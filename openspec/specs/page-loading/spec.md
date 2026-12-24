# page-loading Specification

## Purpose

Defines what the public site downloads before and during first paint, so the
headline draws quickly in its real font without moving and every page stays
within a small entry-script budget.

## Requirements

### Requirement: Site fonts are served from the site's own origin
The public site SHALL serve every Barlow and Barlow Condensed weight it uses as `woff2` files from its own origin and SHALL NOT request any stylesheet or font from `fonts.googleapis.com` or `fonts.gstatic.com`. The display weight the page headline uses SHALL be preloaded in the document head.

#### Scenario: No third-party font requests
- **WHEN** a visitor opens the home page, a battle page or `/privacy`
- **THEN** the network log has no request to `fonts.googleapis.com` or `fonts.gstatic.com` and the font files come from `/fonts/`

#### Scenario: Headline font is preloaded
- **WHEN** the HTML of any page is fetched
- **THEN** the head has a `<link rel="preload" as="font" type="font/woff2" crossorigin>` for the Barlow Condensed headline weight

### Requirement: Font swap does not move text
Each Barlow family SHALL be followed in its font stack by a fallback face whose size and vertical metrics are adjusted to match it, so text drawn in the fallback occupies the same line height and close to the same width as the real font.

#### Scenario: Headline keeps its place when the font arrives
- **WHEN** a page is loaded with the font requests delayed, then the fonts arrive
- **THEN** the `<h1>` keeps its height and the content below it does not move

### Requirement: Entry script stays under budget
The script every page loads first SHALL be under 150 KB gzipped. The Supabase client, the sign-in and sign-up dialogs with their form validation, the contact form and the search results panel SHALL load only when first needed.

#### Scenario: Production build size
- **WHEN** the website is built for production
- **THEN** the entry chunk is under 150 KB gzipped

#### Scenario: Sign-in loads on demand
- **WHEN** a visitor presses Sign in for the first time
- **THEN** the sign-in dialog's code is downloaded then and the dialog opens

### Requirement: Pages load only the code they use
Legal pages and list pages SHALL NOT download the lyrics, transcript or video player code.

#### Scenario: Privacy page
- **WHEN** a visitor opens `/privacy` directly
- **THEN** no script holding the lyric mapping, the transcript view or the YouTube player is requested

### Requirement: Pages are served from near the audience
The production website SHALL run in Railway's Southeast Asia (Singapore) region, so a page already in the server's cache reaches a visitor in the Philippines without crossing the Pacific.

#### Scenario: Cached page from the Philippines
- **WHEN** a visitor in the Philippines, on an already open connection, requests a page the server has cached
- **THEN** the median time to first byte is under 100 ms
