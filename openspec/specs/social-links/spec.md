# social-links Specification

## Purpose

Defines how links to an emcee's or a league's social profiles open on the public site, so visitors can look at a profile without leaving the page they are on.

## Requirements

### Requirement: Social profiles open in a window on the page
Choosing a social link whose network offers an embedded view of that profile SHALL open that view in a window on top of the current page, without changing the address or leaving the site. This SHALL cover Facebook pages, Instagram profiles, Spotify artists, and YouTube links that hold a channel id or a `/user/` name. The window SHALL name the profile's owner and the network.

#### Scenario: Opening an Instagram profile
- **WHEN** a visitor chooses the Instagram link of an emcee
- **THEN** a window titled "<alias> on Instagram" opens over the page and shows that Instagram profile, and the address does not change

### Requirement: Networks load only on request
Nothing SHALL be requested from a social network before the visitor opens its window, and the framed page SHALL NOT be able to navigate the site away.

#### Scenario: Before opening
- **WHEN** a visitor views a page with social links and opens none
- **THEN** no request goes to Facebook, Instagram or Spotify

### Requirement: Open in new tab
The window SHALL always offer "Open in new tab", which opens the recorded profile address in a new tab. A social link SHALL stay a real link to that address, so opening it with a modifier key or the middle button gives a new tab as usual.

#### Scenario: From the window
- **WHEN** a visitor chooses "Open in new tab" in the window
- **THEN** the recorded profile address opens in a new tab and Battle Rap PH stays open

#### Scenario: Modified click
- **WHEN** a visitor Ctrl-clicks or Cmd-clicks a social link
- **THEN** the profile opens in a new tab and no window opens

### Requirement: Links that cannot be shown open a new tab
A social link with no embedded view (Twitter/X, YouTube `@handle` and custom-name addresses, share links, and any address not recognised) SHALL open directly in a new tab and SHALL NOT open an empty window.

#### Scenario: X profile
- **WHEN** a visitor chooses an emcee's Twitter link
- **THEN** it opens in a new tab and no window opens

### Requirement: Empty profile message
While the frame loads the window SHALL say so. Where the network shows nothing for a profile, as Facebook does for personal profiles, the visitor SHALL see a message that the network may show little or nothing of the profile here and that "Open in new tab" shows all of it.

#### Scenario: Personal Facebook profile
- **WHEN** a visitor opens the Facebook link of an emcee whose link is a personal profile
- **THEN** the window shows the message instead of a blank area

### Requirement: Closing the window
The window SHALL close with its close button, the Escape key or a tap outside it, SHALL keep keyboard focus out of the page behind while open, and SHALL return focus to the link that opened it. It SHALL fit screens from 320px wide without sideways scrolling.

#### Scenario: Escape
- **WHEN** a visitor presses Escape with the focus on the window's controls
- **THEN** the window closes and the focus is back on the social link
