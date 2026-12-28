# site-navigation Specification

## Purpose
Defines the public site's shared frame: header navigation, footer, light/dark theme, notifications and page-view tracking.

## Requirements

### Requirement: Header navigation
The header SHALL show the Battle Rap PH logo and links to Home, Emcees, Battles, Events, Tournaments, Venues and Leagues, in that order, marking the link whose section matches the first part of the current path. On screens narrower than 1024 px the links SHALL move into a menu drawer that closes with Esc.

#### Scenario: Active section
- **WHEN** a visitor is on `/emcees/some-emcee`
- **THEN** the Emcees link is marked active

#### Scenario: Tournament page
- **WHEN** a visitor is on `/tournaments/isabuhay-2026`
- **THEN** the Tournaments link is marked active

#### Scenario: League page
- **WHEN** a visitor is on `/leagues/fliptop`
- **THEN** the Leagues link is marked active

#### Scenario: Opening Leagues from the menu drawer
- **WHEN** a visitor on a phone opens the menu and taps Leagues
- **THEN** the `/leagues` page opens and the menu closes

### Requirement: Footer
The footer SHALL link to Emcees, Battles, Events, Tournaments, Venues and Leagues, in that order, and to the `/about`, `/contact`, `/terms` and `/privacy` pages. Every one SHALL be a plain link that works without scripts.

#### Scenario: Opening Submissions
- **WHEN** a visitor clicks Contact in the footer
- **THEN** the `/contact` page opens showing the contact form, and no email address

#### Scenario: Opening About
- **WHEN** a visitor clicks About in the footer of any page
- **THEN** the `/about` page opens

#### Scenario: Opening Privacy
- **WHEN** a visitor clicks Privacy in the footer
- **THEN** the `/privacy` page opens

#### Scenario: Opening Leagues
- **WHEN** a visitor clicks Leagues, below Venues in the footer
- **THEN** the `/leagues` page opens

### Requirement: Theme toggle
Visitors SHALL be able to switch between light and dark themes. The choice SHALL be remembered on the device and applied before the page is drawn. With no saved choice the site SHALL open in dark, whatever the device preference is. A visitor who saved the System choice SHALL get the device preference, falling back to dark.

#### Scenario: Returning visitor
- **WHEN** a visitor who chose light reloads the site
- **THEN** the site opens in light theme without flashing dark first

#### Scenario: First visit on a light device
- **WHEN** a visitor with no saved theme choice opens the site on a device set to light
- **THEN** the site opens in dark theme

#### Scenario: Saved System choice
- **WHEN** a visitor who chose System reloads the site on a device set to light
- **THEN** the site opens in light theme without flashing dark first

### Requirement: Scroll to top between sections
Moving to a page in a different section SHALL scroll the window to the top, except in watch mode.

#### Scenario: From battles to emcees
- **WHEN** a visitor scrolled down on `/battles` opens an emcee
- **THEN** the emcee page opens scrolled to the top

### Requirement: Notifications
Status messages SHALL appear as a toast in the bottom-right corner for 5 seconds, one at a time.

#### Scenario: Second message
- **WHEN** a second toast is shown while one is visible
- **THEN** it replaces the first

### Requirement: Page-view tracking
When analytics is on, the site SHALL record one page view for the first page and one for every change of URL, including changes to search parameters; when it is off nothing SHALL be tracked. Page views that happen before the analytics script has loaded SHALL be kept and sent once it has, each with its own URL. A visit that ends before the script has loaded MAY go uncounted.

#### Scenario: Changing the page number
- **WHEN** analytics is on and a visitor moves to page 2 of a list
- **THEN** a page view is recorded for the new URL

#### Scenario: First page
- **WHEN** analytics is on and a visitor opens a page and stays until the analytics script has loaded
- **THEN** exactly one page view is sent for that page

### Requirement: Not-found page
An address that matches no page, or a battle, emcee, event, venue or league that does not exist, SHALL show a "Page not found" message inside the site's header and footer with a link back to the home page, and SHALL answer with HTTP 404.

#### Scenario: Unknown battle
- **WHEN** a visitor opens `/battles/does-not-exist`
- **THEN** the response is 404 and the page shows the header, a "Page not found" message with a link home, and the footer

#### Scenario: Unknown address
- **WHEN** a visitor opens `/no-such-page`
- **THEN** the response is 404 and the page shows the header, the "Page not found" message and the footer

### Requirement: Error page
When a page fails to load (for example the database is unreachable), the site SHALL show a "Something went wrong" message inside the header and footer, with a "Try again" button that reloads the page's data and a link home, and SHALL answer with HTTP 500 when rendered on the server.

#### Scenario: Database unreachable
- **WHEN** a visitor opens a battle page while the database cannot be reached
- **THEN** the response is 500 and the page shows the header, the "Something went wrong" message with "Try again" and a home link, and the footer

### Requirement: Error details stay hidden
The error page SHALL NOT show the error's message, code or stack to the visitor; the error SHALL be written to the log instead.

#### Scenario: Database error text
- **WHEN** a page fails with the error "connect ECONNREFUSED"
- **THEN** the page does not contain "ECONNREFUSED" and the error is logged

### Requirement: Navigation progress bar
While the site is loading the next page after a visitor follows a link or changes the address in the app, a thin bar in the site's accent colour SHALL run along the top of the window and SHALL complete and disappear once the page is ready. A navigation that finishes within a short delay SHALL show no bar.

#### Scenario: Slow page load
- **WHEN** a visitor opens a battle from the battles list and its data takes a second to load
- **THEN** a progress bar shows at the top of the window until the battle page appears, then completes and hides

#### Scenario: Instant navigation
- **WHEN** a visitor opens a page whose data was already preloaded
- **THEN** no progress bar appears

#### Scenario: First visit
- **WHEN** a visitor opens the site directly from a link
- **THEN** no progress bar appears for the page the server already rendered

### Requirement: League links
Wherever the website names a battle's, event's or tournament's league on the home page, on list cards and on battle, emcee, event, tournament and venue pages, the name SHALL link to that league's page. These links SHALL NOT lead to a search or filtered list. A missing league SHALL be shown without a link.

#### Scenario: League on the home page
- **WHEN** a visitor clicks "FlipTop" under a battle or event on the home page
- **THEN** `/leagues/fliptop` opens

#### Scenario: League on an event card
- **WHEN** a visitor clicks the league name on a card in `/events`
- **THEN** the league's page opens, while the rest of the card opens the event

### Requirement: Failed pages are not cached
When the main content of a page cannot be read on the server, including the main list of the home page and of the battles, emcees, events, venues and tournaments pages, the server SHALL answer with HTTP 500 and the error page. A page whose content throws while it is rendered SHALL answer with HTTP 500 too. A HEAD request SHALL answer with the same status as GET. An answer of 500 or above SHALL NOT be cached, so the next request renders the page again. A secondary part that cannot be read SHALL NOT fail the page.

#### Scenario: List page while the database is down
- **WHEN** a crawler opens `/battles`, no copy is cached and the database cannot be reached
- **THEN** the answer is 500 with the error page, not an empty list

#### Scenario: Page that breaks while rendering
- **WHEN** a page's content throws while the server renders it, and the page is requested twice
- **THEN** both answers are 500 and the page is rendered each time

#### Scenario: Status of a HEAD request
- **WHEN** a client sends HEAD for `/no-such-page`
- **THEN** the answer is 404

#### Scenario: Database back
- **WHEN** the database is reachable again and `/battles` is requested
- **THEN** the answer is 200 with the battles listed

### Requirement: Browse links on fallback pages
The not-found and error pages SHALL link to the battles, emcees, events, tournaments and venues lists.

#### Scenario: Browsing on from a missing page
- **WHEN** a visitor opens `/no-such-page`
- **THEN** the page links to Battles, Emcees, Events, Tournaments and Venues

### Requirement: No debug page in production
A production build SHALL answer `/debug` with the not-found page and HTTP 404.

#### Scenario: Debug address on the live site
- **WHEN** anyone opens `/debug` on the live site
- **THEN** the answer is 404 and no configuration value is shown on the page

### Requirement: Detail pages without their main list are not cached
An emcee's battle history, an event's line-up and a venue's events are the main content of their pages. When one of them cannot be read on the server, the answer SHALL be HTTP 500 with the error page and SHALL NOT be cached. A secondary part that cannot be read, such as an event's neighbours, its venue details or a venue's statistics, SHALL NOT fail the page.

#### Scenario: Detail page without its main list
- **WHEN** no copy is cached, an event can be read but its line-up cannot, and a crawler opens the event's page
- **THEN** the answer is 500 with the error page and is not cached

#### Scenario: Detail page without a secondary part
- **WHEN** an event and its line-up can be read but its neighbouring events cannot
- **THEN** the answer is 200 with the line-up

### Requirement: Detail list that fails in the browser
When a visitor moves to an emcee, event or venue page within the site and only its main list cannot be read, the page SHALL still show the rest of its content, with an error and a "Try again" button in the list's place. It SHALL NOT say that nothing is logged, and SHALL NOT show counts taken from the missing list as 0.

#### Scenario: Line-up fails after following a link
- **WHEN** a visitor follows a link to an event and its line-up cannot be read
- **THEN** the page shows the event's name, date and venue, and an error with "Try again" where the line-up belongs

#### Scenario: Trying again
- **WHEN** the visitor presses "Try again" and the line-up can be read
- **THEN** the line-up replaces the error

### Requirement: Links in list rows are easy to tap
In lists where a row opens one page and also holds smaller links to others (league, event, emcee, venue), each smaller link SHALL have a hit area at least 24 CSS pixels tall. Hit areas of neighbouring links SHALL NOT overlap, also when the links wrap onto more than one line.

#### Scenario: Emcee battle history on a phone
- **WHEN** a visitor on a phone taps just above or below an event's name in a row of an emcee's battle history
- **THEN** that event's page opens, not the battle's

#### Scenario: Rest of the row
- **WHEN** a visitor taps a part of the row away from its smaller links
- **THEN** the row's main page opens

#### Scenario: Automated check
- **WHEN** Lighthouse checks touch targets on the home page, an emcee page and a league page
- **THEN** the check passes

### Requirement: Spoken names match visible text
A link or button that shows text SHALL have an accessible name that contains that text. A keyboard shortcut shown inside a button SHALL NOT be read out as part of its name.

#### Scenario: Voice control on a battle page
- **WHEN** a voice control user on a battle page says "click All battles"
- **THEN** the "All battles" links are matched, each one's name also saying which emcee it is for

#### Scenario: Header search button
- **WHEN** a screen reader reads the header search button on a wide screen
- **THEN** it says "Search the archive" without the shortcut

### Requirement: Analytics only on the live site
Analytics SHALL be on only when the site's build has an analytics id and the indexable setting equal to `true`, and the page is not opened on the visitor's own machine (`localhost`, a `.localhost` name, `127.0.0.1` or `[::1]`). A build without the indexable setting SHALL render no analytics code in its pages, even with an analytics id configured.

#### Scenario: Staging
- **WHEN** a visitor opens a page of a copy built with an analytics id and without the indexable setting
- **THEN** the page has no analytics code, the analytics script is never requested and no page view is recorded

#### Scenario: Production build on localhost
- **WHEN** a developer opens a page of a production build on `localhost`
- **THEN** the analytics script is never requested and no page view is recorded

#### Scenario: Live site
- **WHEN** a visitor opens a page on the production site
- **THEN** analytics is on

### Requirement: Header fits on one row
From 1024 px up, the header's logo, links, search, theme and account controls SHALL fit on one row without overlapping or running past the edge, signed in or out. Where there is no room for the search box, an icon button that opens the same search SHALL take its place.

#### Scenario: Small desktop window
- **WHEN** a signed-in visitor opens the site in a window 1024 px wide
- **THEN** all seven links, the search icon button and the account controls show on one row, inside the page
