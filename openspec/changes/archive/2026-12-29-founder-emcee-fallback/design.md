# Design

## Context

`web_league_detail` returns `founderProfiles` from the founder record, with only the picture taken from the linked emcee. Staging and production read the same database.

## Goals / Non-Goals

**Goals:** a linked founder needs no retyped details; later edits to the emcee show up by themselves.

**Non-Goals:** changing stored founder records, or the admin form.

## Decisions

- **Fall back in `web_league_detail`, not in the web app or by copying on save.** Every client gets the same answer, founders already linked are fixed at once, and nothing goes stale. Copying on save would freeze the emcee's details at the time of linking.
- **Each detail falls back on its own.** The two records are the same person, so a founder with only Facebook filled in still gets the emcee's Instagram. Blank text counts as empty.
- **The picture order stays as it is:** the emcee's first, then the founder's.
- **`youtube` and `spotify` are new fields, always the emcee's.** Website stays the founder's, since an emcee has none. Extra fields do not affect the site that is live now.
- **The links keep the league page's text style**, in the order Website, Facebook, Instagram, X, YouTube, Spotify.

## Risks / Trade-offs

- An admin cannot hide one emcee detail on the founder alone; they would change the emcee or unlink the founder.
- League pages are cached for up to an hour, so the details take that long to appear.
