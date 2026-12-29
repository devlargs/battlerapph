# Design

## Context

`emceeSnippet` (`lib/seo/page-snippets.ts`) builds "<bio> Real name: <name>. Battled <opponents>. Record: …" within 300 characters. `personJsonLd` already passes `emcee.accolades` as `award`, emoji included. Tournament accolades read "🏆 <tournament> Champion", "🥈 <tournament> Finalist" or "🥉 <tournament> Semi-Finalist"; others are typed by hand, such as "👀 Most Viewed Battle Rapper in the World".

## Goals / Non-Goals

**Goals:** a search for an emcee and their title finds a description that names it.

**Non-Goals:** changing the title, which holds the "Battles, Record & Lyrics" words people search for in at most 70 characters.

## Decisions

- **Accolades come before opponents.** A title says more about an emcee than who they faced, so opponents give way when the text is too long.
- **Order: championships, hand-typed accolades, finalist, semi-finalist**, read from the ending of the text. Within each, the stored order stays.
- **Emoji are removed when the text is built**, in one helper used by both the description and the structured data. The stored accolades and badges keep them.
- **The profile's own text does not change.** The badges already show the accolades there, so only the search description gains the sentence.

## Risks / Trade-offs

- Google often shows only the first 160 characters. Most bios are about 90, so the first accolade normally fits.
