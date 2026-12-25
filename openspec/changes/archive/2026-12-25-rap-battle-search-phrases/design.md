# Design

## Context

The home title, H1, canonical address, sitemap and structured data already target the brand. Wording is the remaining on-page gap.

## Decisions

- **Title and H1 stay.** The title already holds "Battle Rap PH" and "Battle Rap Philippines" in 63 characters. Adding "Rap Battle" would push out "FlipTop" or be cut off, and changing it again so soon delays its evaluation.
- **One natural mention, no phrase list.** Repeating every word order, or hiding the phrases, is keyword stuffing under Google's spam policies. Search engines match "rap battle ph" from "rap battle" plus the brand and "Philippines".
- **No landing page per phrase.** Near-identical pages are doorway pages and would compete with the home page.
- **Alternate names are real names only.** The domain is added because Google accepts it as a fallback site name. "Rap Battle PH" is not a name of the site, so it is not claimed as one.

## Outside the code (for the owner)

- `www.battlerapph.com` has no DNS record, so the existing `www` redirect never answers.
- Google Search Console: verify the domain, submit the sitemap and request indexing of the home page.
- Links from other sites. FlipTop, Wikipedia and news sites hold the generic phrases, and wording alone will not outrank them.

## Risks

- Rankings cannot be verified from here; only the served text can.
