# social-links Delta

## REMOVED Requirements

### Requirement: Empty profile message
**Reason**: The window no longer frames a Facebook page that shows a cut-off card or nothing, so there is no empty area to explain.
**Migration**: "Facebook pages are framed only with a full card" replaces it.

## ADDED Requirements

### Requirement: Facebook pages are framed only with a full card
The window of a Facebook link SHALL open at once, say that it is loading, and frame Facebook only when Facebook gives that page a full card (cover, details and posts). Where Facebook gives a short strip or nothing, or where this cannot be found out within a few seconds, the window SHALL show its own panel instead.

#### Scenario: Full card
- **WHEN** a visitor opens the Facebook link of Motus, for which Facebook gives a full card
- **THEN** the window shows that card with its posts

#### Scenario: Short strip
- **WHEN** a visitor opens the Facebook link of FlipTop, for which Facebook gives only a cut-off strip
- **THEN** the window shows the panel with the page's address and "Open in new tab", and no white area

#### Scenario: Nothing to show
- **WHEN** a visitor opens the Facebook link of an emcee for whom Facebook gives nothing
- **THEN** the window shows the same panel

#### Scenario: Facebook does not answer
- **WHEN** it cannot be found out what Facebook gives for a page
- **THEN** the window shows the same panel

### Requirement: Loading message
While a network's frame loads the window SHALL say so. Once it has loaded, the window SHALL show no message of its own below or beside it.

#### Scenario: Loaded profile
- **WHEN** a visitor opens a Spotify, Instagram or YouTube link and it has loaded
- **THEN** the window shows no message of its own

## MODIFIED Requirements

### Requirement: Social profiles open in a window on the page
Choosing any social link of an emcee, a league or a founder, their website included, SHALL open a window on top of the current page, without leaving the site. The window SHALL show what can be shown inside the site: Facebook pages with a full card, Instagram profiles, Spotify artists, YouTube links that hold a channel id or a `/user/` name, and the websites on the site's list. The window SHALL name the profile's owner and the network, or the website's host.

#### Scenario: Opening an Instagram profile
- **WHEN** a visitor chooses the Instagram link of an emcee
- **THEN** a window titled "<alias> on Instagram" opens over the page and shows that Instagram profile, and the address does not change

#### Scenario: Opening a league's website
- **WHEN** a visitor chooses "Website" on FlipTop's league page
- **THEN** a window titled "FlipTop on fliptop.com.ph" opens over the page and shows that website

### Requirement: Links that cannot be shown get a panel in the window
A social link that cannot be shown inside the site (Twitter/X, Facebook pages without a full card, YouTube `@handle` and custom-name addresses, share links, and websites not on the site's list) SHALL open the window with a panel that says so, names the address and offers "Open in new tab" as its one action. It SHALL NOT show an empty or broken frame.

#### Scenario: X profile
- **WHEN** a visitor chooses an emcee's Twitter link
- **THEN** a window titled "<alias> on X" opens with the profile's address and an "Open in new tab" button, and nothing is requested from X
