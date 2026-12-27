# Proposal

## Why

Every social link on an emcee's or a league's page sends the visitor to another site. The owner wants visitors to look at a Facebook page or an Instagram profile without leaving Battle Rap PH.

## What Changes

- A social link opens in a window on top of the page, showing the network's own embedded view of that profile. The window names whose profile it is and has "Open in new tab" and close controls.
- Works for Facebook, Instagram, Spotify, and YouTube links that hold a channel id or a legacy user name.
- Networks refuse to be framed at their normal address, so only their official embeds can be shown. Links with no embed keep opening in a new tab: every Twitter/X link, YouTube `@handle` and custom-name links, Facebook share links.
- Facebook answers with an empty frame for personal profiles, which the page cannot detect. The window says so behind the frame and points to "Open in new tab".
- The site's Content-Security-Policy allows frames from Facebook, Instagram and Spotify.

Out of scope: a league's website link, Ko-fi, YouTube video links, and the admin console.

## Capabilities

### New Capabilities
- `social-links`: how a link to an emcee's or a league's social profile opens on the public site

### Modified Capabilities
- `emcee-profiles`: social links on the profile and the directory cards follow `social-links` instead of always opening a new tab
- `league-pages`: the league's social links follow `social-links`; its website link still opens a new tab
- `security-headers`: frames are also allowed from Facebook, Instagram and Spotify
- `legal-pages`: the privacy policy covers profiles shown from social networks

## Impact

- `apps/web`: `EmceeDetail`, `Emcees`, `LeagueDetail`, `security-headers.ts`, a new link component, window and address helper
- The privacy policy names the networks whose profiles can be shown
- No new dependency, environment variable, database change or script; third-party frames load only after a visitor opens one
