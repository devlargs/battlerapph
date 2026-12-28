# Proposal

## Why

Reviewing the social window, the owner found that Facebook's short profile card sits above a large message that fills the rest of the window, and that most YouTube links on the emcee page and the emcees list leave the page for a new tab. Both pages already use the same link component; those YouTube links are `@handle` and custom-name addresses, which YouTube does not embed.

## What Changes

- The message "may show little or nothing of this profile here" no longer appears below what a network shows. A Facebook window has a white background, so a short Facebook card reads as one page instead of a strip above a dark area.
- Where Facebook shows nothing at all, a short note stands where its card would be. Facebook's card covers the note whenever there is one.
- A script turns stored YouTube links without an embedded view into the same channel's `/channel/UC…` address, so they open in the window everywhere. It is run once for the current links and can be run again for new ones.

Not possible: X (Twitter) in the window. X answers "Rate limit exceeded" to browsers that ask for an embedded profile, so those links keep opening a new tab. Facebook gives other sites only a name, a follower count and a Follow button for some profiles; the site cannot show more.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `social-links`: no message below a profile; a note only where Facebook shows nothing; stored YouTube links are kept in a form that can be shown

## Impact

- `apps/web`: `SocialWindow`, `social-embed.ts`
- `tools`: a hand-run backfill; `emcees.youtube` rows change to the same channel's permanent address
- No new dependency, environment variable or migration
