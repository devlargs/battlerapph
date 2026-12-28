# Design

## Context

Accolades are plain strings in `emcees.accolades`. Triggers write the
tournament ones with the exact text of `tournament_accolades(name)`, and
tournament names are unique, so the text identifies the tournament.

## Goals / Non-Goals

**Goals:** a correct link in the server HTML, with no extra request.

**Non-Goals:** changing how accolades are stored or edited.

## Decisions

- **Match in the database.** `web_emcee_detail` gains `accoladeTournaments`, a
  list of `{ accolade, _id, slug }`. The label format stays in one place.
  Rejected: parsing the text on the website, which repeats the format and
  guesses at slugs.
- **Keep `accolades` as strings.** Structured data and the mobile app read it.
  The new field is optional in the type, so the site works with either version
  of the function.
- **Let clients run `tournament_accolades(text)`.** `web_emcee_detail` runs as
  the caller, so it needs the grant. The function only formats its argument and
  reads no table. Rejected: making the whole profile function security definer.

## Risks / Trade-offs

- [A hand-typed accolade equal to a tournament's label links too] → It names
  that tournament, so the link is right.
- [Every profile read compares against all tournaments] → There are few, and
  the emcee's accolades are a short array.
