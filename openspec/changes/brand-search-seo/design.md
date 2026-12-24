# Design

## Context

The live production site (checked 2026-12-24) answers 200 on `/`, `robots.txt` allows crawling and lists `/sitemap.xml`, the index lists every kind's sitemap, and pages carry canonicals and `en_PH`. Indexing is not blocked. The weak points are on the home page: the only H1 is the featured match-up, the text never says "Battle Rap Philippines", and the Organization and WebSite JSON-LD give only `name`, `url` and `logo`. `www.battlerapph.com` does not resolve.

## Goals / Non-Goals

**Goals:** give Google a clear, consistent signal that battlerapph.com *is* "Battle Rap PH" / "Battle Rap Philippines": title, H1, body copy and structured data all say so. Also give it a WebSite name and alternate names so the site name shows in results.

**Non-Goals:** new pages, keyword-stuffed copy, new env vars (for example a Search Console meta tag; DNS verification needs no code), and social `sameAs` links (no official profiles are recorded in the repo yet).

## Decisions

- **Exact phrases in title and H1.** Google ranks a brand query on title, H1, anchor text and the WebSite site-name data. The title keeps "Battle Rap PH" first (the brand), followed by "Battle Rap Philippines" for the long-form query. Alternative: a separate landing page for "Battle Rap Philippines". Rejected, because it splits signals across two pages.
- **Brand intro band instead of retitling the featured hero.** The featured battle is editorial and changes monthly. A stable H1 above it, plus one sentence of copy that uses live counts, gives crawlers lasting text without removing the hero. The match-up keeps its size and style; only its tag changes to `h2`. The band follows the existing token and `shell` styles (Hallmark rules: no new colours, no decorative filler).
- **`alternateName` on both Organization and WebSite.** This is what Google's site-name docs ask for. `areaServed: Philippines` and `inLanguage: en-PH` add a local signal.
- **One description constant** in `config/site.ts` shared by the root head, the home head and the JSON-LD, so they never drift.

## Risks / Trade-offs

- [Ranking depends on off-site factors the code cannot control] → The user should do these by hand: verify `battlerapph.com` in Google Search Console (DNS TXT record), submit `https://battlerapph.com/sitemap.xml`, use URL Inspection → Request indexing on `/`, add a `www` CNAME that redirects to the apex on Railway, and get links from the leagues' pages, emcees' bios, YouTube descriptions and Facebook groups.
- [A longer title could be cut off in results] → It is 55 characters, under Google's ~60 limit.
