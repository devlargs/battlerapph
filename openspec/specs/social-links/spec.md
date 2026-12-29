# social-links Specification

## Purpose

Defines how links to an emcee's or a league's social profiles open on the public site, so visitors can look at a profile without leaving the page they are on.

## Requirements

### Requirement: Social profiles open in a window on the page
Choosing any social link of an emcee, a league or a founder, their website included, SHALL open a window on top of the current page, without leaving the site. The window SHALL show what can be shown inside the site: Facebook pages with a full card, Instagram profiles, Spotify artists, YouTube links that hold a channel id or a `/user/` name, and the websites on the site's list. The window SHALL name the profile's owner and the network, or the website's host.

#### Scenario: Opening an Instagram profile
- **WHEN** a visitor chooses the Instagram link of an emcee
- **THEN** a window titled "<alias> on Instagram" opens over the page and shows that Instagram profile, and the address does not change

#### Scenario: Opening a league's website
- **WHEN** a visitor chooses "Website" on FlipTop's league page
- **THEN** a window titled "FlipTop on fliptop.com.ph" opens over the page and shows that website

### Requirement: Networks load only on request
Nothing SHALL be requested from a social network or a linked website before the visitor opens its window, and the framed page SHALL NOT be able to navigate the site away.

#### Scenario: Before opening
- **WHEN** a visitor views a page with social links and opens none
- **THEN** no request goes to Facebook, Instagram, Spotify or the linked websites

### Requirement: Open in new tab
The window SHALL always offer "Open in new tab", which opens the recorded profile address in a new tab. A social link SHALL stay a real link to that address, so opening it with a modifier key or the middle button gives a new tab as usual.

#### Scenario: From the window
- **WHEN** a visitor chooses "Open in new tab" in the window
- **THEN** the recorded profile address opens in a new tab and Battle Rap PH stays open

#### Scenario: Modified click
- **WHEN** a visitor Ctrl-clicks or Cmd-clicks a social link
- **THEN** the profile opens in a new tab and no window opens

### Requirement: Closing the window
The window SHALL close with its close button, the Escape key or a tap outside it, SHALL keep keyboard focus out of the page behind while open, and SHALL return focus to the link that opened it. It SHALL fit screens from 320px wide without sideways scrolling.

#### Scenario: Escape
- **WHEN** a visitor presses Escape with the focus on the window's controls
- **THEN** the window closes and the focus is back on the social link

### Requirement: YouTube links kept in a form that can be shown
The archive SHALL have a script, run by hand, that replaces a YouTube link that has no embedded view with the same channel's `/channel/UC…` address, for an emcee's YouTube link and for a league's or founder's website. It SHALL leave alone a link whose channel no longer exists or has no public videos, SHALL list those links, and SHALL change nothing unless told to.

#### Scenario: Handle link
- **WHEN** the script is run for an emcee whose link is `https://www.youtube.com/@KuyaPams`
- **THEN** the stored link is that channel's `/channel/UC…` address and choosing it on the emcee page or the emcees list opens the channel's videos in the window

#### Scenario: League whose website is a YouTube channel
- **WHEN** the script is run for a league whose website is `https://www.youtube.com/c/motusbattleleague`
- **THEN** the stored website is that channel's `/channel/UC…` address and "Website" opens the channel's videos in the window

#### Scenario: Channel that no longer exists
- **WHEN** a stored link answers 404 on YouTube
- **THEN** the link is unchanged and the script names its owner

### Requirement: Links that cannot be shown get a panel in the window
A social link that cannot be shown inside the site (Twitter/X, Facebook pages without a full card, YouTube `@handle` and custom-name addresses, share links, and websites not on the site's list) SHALL open the window with a panel that says so, names the address and offers "Open in new tab" as its one action. It SHALL NOT show an empty or broken frame.

#### Scenario: X profile
- **WHEN** a visitor chooses an emcee's Twitter link
- **THEN** a window titled "<alias> on X" opens with the profile's address and an "Open in new tab" button, and nothing is requested from X

### Requirement: Social links open inside the mobile app
In the mobile app, choosing an emcee's social link SHALL open that address in a browser inside the app, titled with the emcee's name and the address's host. It SHALL show that the page is loading, SHALL say when it cannot be loaded, SHALL offer "Browser" to open the address in the phone's browser, and SHALL return to the emcee with "Done" or the Android back button. A page SHALL NOT be able to switch to another app.

#### Scenario: Twitter link in the app
- **WHEN** a fan taps "Twitter" on an emcee in the mobile app
- **THEN** the X profile opens inside the app and "Done" returns to the emcee

#### Scenario: No connection
- **WHEN** the page cannot be loaded
- **THEN** the in-app browser says so and still offers "Browser" and "Done"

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
