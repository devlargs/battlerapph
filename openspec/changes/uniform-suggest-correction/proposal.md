## Why

Battle, event, tournament, venue and emcee pages take corrections, but a league's page does not, so a wrong founder or link can only be reported through the contact form. The control also differs from page to page: a bordered button on event and venue pages, small underlined text on the tournament page, an uppercase text action in section heads, and "Suggest an edit" instead of "Suggest a correction" on the emcee profile. The same action should look and read the same everywhere.

## What Changes

- The league page header offers "Suggest a correction": the fan picks which fact is wrong ("League name", "Picture", "Description", "Website", "Facebook", "Instagram", "X", "Founders", "Events", "Battles", "Emcees", "Tournaments" or "Something else"), sees what is listed now and describes the fix.
- It is stored as league feedback with the field `facts`. The admin shows it next to the league's current facts; approving only marks it approved.
- Every page uses one shared "Suggest a correction" control with the same wording, icon and style, in page headers and section heads alike.
- The emcee profile's "Suggest an edit" becomes "Suggest a correction", on the control and as the form's title. What the form does is unchanged.

Out of scope: the pen next to a lyric line, and merging the emcee profile form with the facts form.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `league-pages`: the league page offers "Suggest a correction".
- `emcee-profiles`: "Suggest an edit" is now called "Suggest a correction".
- `feedback-and-contact`: league feedback may name the field `facts`, never applied to the league; the control is the same on every page.

## Impact

- `supabase`: `submit` accepts league feedback with field `facts` (redeploy). No migration: the `league` page, the `facts` field and the league target of the feedback lists already exist.
- `packages/data`: `FactsCorrectionPage` gains `league`.
- `apps/web`: the shared control on six pages, `lib/league-facts.ts`, wording in settings and on the about page.
- `apps/admin`: league facts corrections in the review window, and Accept marks them approved without changing the league.
