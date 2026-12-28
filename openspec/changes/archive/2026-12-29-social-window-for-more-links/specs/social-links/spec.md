# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: YouTube links kept in a form that can be shown
The archive SHALL have a script, run by hand, that replaces an emcee's YouTube link that has no embedded view with the same channel's `/channel/UC…` address. It SHALL leave alone a link whose channel no longer exists or has no public videos, SHALL list those links, and SHALL change nothing unless told to.

#### Scenario: Handle link
- **WHEN** the script is run for an emcee whose link is `https://www.youtube.com/@KuyaPams`
- **THEN** the stored link is that channel's `/channel/UC…` address and choosing it on the emcee page or the emcees list opens the channel's videos in the window

#### Scenario: Channel that no longer exists
- **WHEN** a stored link answers 404 on YouTube
- **THEN** the link is unchanged and the script names the emcee
