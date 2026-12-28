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
While the frame loads the window SHALL say so. Once a network has shown a profile, the window SHALL NOT show any message of its own below or beside it. Where Facebook shows nothing for a profile, the visitor SHALL see a short note at the top of the window that Facebook does not show it here if the window is empty, and to use "Open in new tab"; the note SHALL be hidden behind whatever Facebook does show. The area Facebook leaves empty SHALL be white, like its card.

#### Scenario: Facebook shows only a short card
- **WHEN** a visitor opens the Facebook link of an emcee for whom Facebook shows only a picture, name and Follow button
- **THEN** the window shows that card on a white background and no message

#### Scenario: Personal Facebook profile
- **WHEN** a visitor opens the Facebook link of an emcee for whom Facebook shows nothing
- **THEN** the window shows the note instead of a blank area

#### Scenario: Other networks
- **WHEN** a visitor opens a Spotify, Instagram or YouTube link and it has loaded
- **THEN** the window shows no message of its own

### Requirement: Closing the window
The window SHALL close with its close button, the Escape key or a tap outside it, SHALL keep keyboard focus out of the page behind while open, and SHALL return focus to the link that opened it. It SHALL fit screens from 320px wide without sideways scrolling.

#### Scenario: Escape
- **WHEN** a visitor presses Escape with the focus on the window's controls
- **THEN** the window closes and the focus is back on the social link

### Requirement: YouTube links kept in a form that can be shown
The archive SHALL have a script, run by hand, that replaces an emcee's YouTube link that has no embedded view with the same channel's `/channel/UC…` address. It SHALL leave alone a link whose channel no longer exists or has no public videos, SHALL list those links, and SHALL change nothing unless told to.

#### Scenario: Handle link
- **WHEN** the script is run for an emcee whose link is `https://www.youtube.com/@KuyaPams`
- **THEN** the stored link is that channel's `/channel/UC…` address and choosing it on the emcee page or the emcees list opens the channel's videos in the window

#### Scenario: Channel that no longer exists
- **WHEN** a stored link answers 404 on YouTube
- **THEN** the link is unchanged and the script names the emcee
