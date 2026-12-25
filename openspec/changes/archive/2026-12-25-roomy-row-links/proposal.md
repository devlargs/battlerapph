# Proposal

## Why

In list rows, the small second-line links (league, event, opponent) are 17 to 21 px tall and sit against the row's main link, so it is easy to open the wrong page on a phone. In a tournament bracket fitted to a phone, links are about 4 px tall. Some controls are also read out under a name that leaves out their visible text, which breaks voice control (issue #65).

## What Changes

- Small links in list rows get a hit area at least 24 px tall that does not cover the row's main link or the next line's links. Their text keeps its size; second lines get a little more space.
- Bracket match cards give each link its own 24 px band at the usual laptop scale.
- While the bracket is shown too small for its links to be tapped accurately, a tap anywhere on it, or one press of Zoom in, brings it to natural size, where the links open pages. A short hint says so.
- "All battles" links on a battle page are named with their visible text first, then the emcee.
- The header search button is named "Search the archive"; its keyboard shortcut is not read out.

**Spec conflict:** `tournament-pages` says the bracket's links keep working and that the whole bracket fits on first view. Both cannot hold on a phone with links big enough to tap. The fitted first view stays; the links wait until the bracket is large enough.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `site-navigation`: new requirements for the size of links in list rows and for spoken names.
- `tournament-pages`: new requirement for links in a small bracket; "Bracket zoom" refers to it.

## Impact

- `apps/web`: shared styles, the list rows on the home, battles, emcee, event and league pages, the bracket and its canvas, the header search button, and the battle page's emcee lists.
- No change to data, the database or the mobile app.
