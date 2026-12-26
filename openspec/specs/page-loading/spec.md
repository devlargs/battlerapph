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

#### Scenario: Home page headline
- **WHEN** the HTML of the home page is fetched
- **THEN** the head has such a link for Barlow Condensed 800, the weight of the home headline

### Requirement: Font swap does not move text
Each Barlow family SHALL be followed in its font stack by a fallback face whose size and vertical metrics are adjusted to match it, so text drawn in the fallback occupies the same line height and close to the same width as the real font.

#### Scenario: Headline keeps its place when the font arrives
- **WHEN** a page is loaded with the font requests delayed, then the fonts arrive
- **THEN** the `<h1>` keeps its height and the content below it does not move

### Requirement: Entry script stays under budget
The scripts every page loads first SHALL total at most 150,000 bytes gzipped, and the checks on `staging` SHALL fail when a production build is over that limit. The Supabase client, the sign-in and sign-up dialogs with their form validation, the contact form, the search results panel, the toast messages and the code that builds page titles, descriptions and structured data SHALL load only when first needed.

#### Scenario: Production build size
- **WHEN** the website is built for production
- **THEN** the entry script is at most 150,000 bytes gzipped

#### Scenario: Build over the limit
- **WHEN** a change pushed to `staging` makes the entry script larger than 150,000 bytes gzipped
- **THEN** the staging checks fail and report the size and the limit

#### Scenario: Sign-in loads on demand
- **WHEN** a visitor presses Sign in for the first time
- **THEN** the sign-in dialog's code is downloaded then and the dialog opens

#### Scenario: First message
- **WHEN** the site shows its first toast message of a visit
- **THEN** the toast code is downloaded then and the message appears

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

### Requirement: Served pages have a maximum age
The server SHALL NOT answer with a cached copy of the home page or of a battle, emcee, event, venue, tournament, league or contact page that was rendered more than one hour ago. The about and legal pages, which hold no archive data, SHALL be served for at most one hour past their one-day lifetime, and the sitemap index for at most one hour past its one-hour lifetime.

#### Scenario: Copy past its lifetime but under the limit
- **WHEN** a battle page is requested 20 minutes after its copy was rendered
- **THEN** the server answers at once with that copy and renders a new one for later visits

#### Scenario: Copy past the limit
- **WHEN** a battle page is requested 61 minutes after its copy was rendered
- **THEN** the server renders the page again and answers with the new page

### Requirement: Data delivered with a page is not downloaded again
The website SHALL treat archive data that arrived with a page as current until it is one hour old, the greatest age of a served archive page, and SHALL NOT request it again while loading the page. Data that belongs to a signed-in user SHALL keep a lifetime of at most 5 minutes.

#### Scenario: Battle page from an older copy
- **WHEN** a visitor opens a battle page whose cached copy is 10 minutes old
- **THEN** the browser makes no `web_battle_detail`, `web_event_battles` or `web_battle_emcee_battles` request

#### Scenario: Home page from an older copy
- **WHEN** a visitor opens the home page from a copy that is 4 minutes old
- **THEN** the browser makes no `web_featured_battle` request

#### Scenario: Data past the limit
- **WHEN** a page asks for archive data the browser has held for more than an hour
- **THEN** the data is downloaded again

### Requirement: Analytics script waits for the page
When analytics is on, the website SHALL NOT request the analytics script before the page's `load` event, and the page's HTML SHALL NOT reference it as an external script or preload. When analytics is off, the script SHALL never be requested.

#### Scenario: Opening a page
- **WHEN** a visitor opens any page with analytics on
- **THEN** the request for the analytics script starts after the page's `load` event

#### Scenario: Analytics not configured
- **WHEN** a visitor opens a page of a site built with no analytics id
- **THEN** the analytics script is never requested

### Requirement: Signed-out visits do not load the database client
Opening a page SHALL request the Supabase client only when the browser holds a stored session, the address carries a sign-in return code, or the page itself needs data that did not arrive with it.

#### Scenario: Signed-out visitor on a text page
- **WHEN** a visitor with no stored session opens `/privacy`
- **THEN** the Supabase client is not requested

#### Scenario: Signed-in visitor
- **WHEN** a visitor with a stored session opens `/privacy`
- **THEN** the Supabase client loads and the header shows their name
