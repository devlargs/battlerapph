# Design

## Context

`founders` and `league_founders` exist; `web_league_detail` returns `founders` as a list of aliases. Staging and production read the same database, so the live website must keep working after the migration.

## Goals / Non-Goals

**Goals:** one optional link from founder to emcee; founders readable in the league page's first HTML.

**Non-Goals:** merging the two tables, copying emcee details into the founder.

## Decisions

- **`founders.emcee_id`, unique, `on delete set null`.** One person is one founder record, who may have founded several leagues. Deleting the emcee keeps the founder.
- **A new `founderProfiles` field.** Changing `founders` from names to objects would break the site that is live now, so it stays as it is.
- **A linked founder shows the emcee's picture**, its small copy first, then the founder's own. It is the face the rest of the site uses, and lighter. An unlinked founder shows their own picture.
- **The name shown is the founder's alias**, which an admin sets for this purpose.
- **Founders sit in the league header**, between the description and the counts: they say what the league is, not what it holds. They use the page's existing type, colours and link styles.

## Risks / Trade-offs

- No founder is linked by the migration. Matching on names could link the wrong person, so an admin does it.
- League pages are cached for up to an hour, so a new link takes that long to appear.
