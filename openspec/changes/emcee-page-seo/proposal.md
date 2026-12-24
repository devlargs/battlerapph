# Proposal

## Why

Issue #43: 170 of the 440 emcee pages have no description, so they say almost nothing about the emcee, and their search description is a bare fallback sentence. Emcee pages also do not link to the emcee's usual opponents, tell search engines nothing about the events they performed at, and no date on the site is machine-readable.

## What Changes

- An emcee without a description gets one built from their battles: how many, in which league, from which year to which, their FlipTop 1v1 record and their latest battle. The profile, the search description and the structured data all use it.
- The profile gains a "Most faced" list of up to 6 opponents, linking to their pages.
- The person's structured data lists the emcee's 5 latest events that have a venue, each with its date, venue and address.
- Battle and event dates carry a machine-readable date.
- The events list and venue pages show dates in Philippine time, like the rest of the site. They used UTC, which is a day early for events stored at Philippine midnight.

Already fixed and out of scope: the portrait's alternative text, dimensions and priority (#34), and the league page links and the FlipTop spelling (#37).

Not included:

- Hometowns, other aliases and social links. The page already outputs them when filled, but no emcee has a hometown or other alias recorded today. That is admin data work.
- Links by hometown or division. No hometown is recorded, and divisions appear only inside bio text.
- The record as structured data. The issue marks it optional, it earns no rich result, and `additionalProperty` is not valid on a person.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `emcee-profiles`: generated description and the "Most faced" list.
- `seo-and-sitemap`: emcee search snippet, performed events in the profile data, and machine-readable dates in Philippine time.

## Impact

- `supabase`: one migration adding `web_emcee_latest_events`, with checks. It goes out before the website build that calls it.
- `packages/data`: the new query and options, and a most-faced helper.
- `apps/web`: emcee route and page, SEO helpers, and the components that show battle or event dates.
- No new dependency or environment variable.
