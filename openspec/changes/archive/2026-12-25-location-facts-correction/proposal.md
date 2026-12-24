## Why

A venue page lists the venue's name, region, province, address, picture, map and the events held there. When one of these is wrong, the only way to report it is the contact form. Battle, event and tournament pages already take a "Suggest a correction"; venue pages do not.

## What Changes

- A "Suggest a correction" button in the venue page header opens the same facts correction form: the fan picks which fact is wrong ("Venue name", "Region", "Province", "Address", "Picture", "Map", "Events held here" or "Something else"), sees what is listed now for it, and describes the fix in free text (up to 1,000 characters).
- Anyone can open the form and write; sending needs a signed-in account and a passing reCAPTCHA check, like the other corrections.
- It is stored as `location` feedback with the field `facts`; the content starts with the fact's name (`Address: …`). The `submit` service accepts `facts` as a location field, next to the existing `phone`, `address` and `email`.
- The admin shows a location facts correction as the venue's current facts next to the suggestion. Approving only marks it approved: the fix is made in the location form. Older location feedback (phone, address, email) keeps its apply-the-difference view.
- "Your feedback" in settings labels it "Venue · Facts" with the venue's name and links to the venue (already handled for location feedback).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `venue-pages`: the venue page offers "Suggest a correction".
- `feedback-and-contact`: location feedback may name the field `facts`; reviewing it never applies text to the venue.

## Impact

- `supabase`: no migration (`location` and `facts` already exist in their enums, and `web_my_feedback` already resolves location targets); a migration check covers the stored item and its target; `submit` accepts `facts` for location (redeploy the function).
- `packages/data`: `FactsCorrectionPage` gains `location`.
- `apps/web`: button and dialog on the venue page, `lib/location-facts.ts`, settings empty-state copy, docs and changelog.
- `apps/admin`: the feedback modal shows location facts corrections next to the venue's facts without applying them; `locationFactsSummary`.
