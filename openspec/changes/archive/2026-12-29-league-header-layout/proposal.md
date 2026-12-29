## Why

The league page header wastes most of its width. The logo and name leave a tall gap beside the description, and the founder takes a full-width row but fills only its first quarter, which pushes the counts and the battles down.

## What Changes

- The logo and the name share one line, with the description, the official links and "Suggest a correction" directly under them.
- On tablets and wider screens the founder stands beside that column with a large portrait, instead of in a row of their own.
- On phones the founder follows the description, with the portrait beside the name.

Out of scope: the counts' links, the lists below the header, the facts shown and the structured data.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `league-pages`: where the header places the league's details and its founders.

## Impact

`apps/web`: `LeagueDetail.tsx` and `LeagueFounders.tsx`. No data, address or search change; headings, text and links stay in the page as first served.
