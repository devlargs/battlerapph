# Proposal

## Why

Battle pages are titled "<battle> lyrics", but on a phone the lyrics are the last section, 5,508 px (6.7 screens) down on Damsa vs Towpher, with no link to them (issue #60).

## What Changes

- The page header gets a "Read the lyrics" link beside "Watch mode".
- On small screens the lyrics come right after the video and the emcee section, before the decision, reviews, facts and related battles. The order changes in the page itself, so keyboard and screen reader order follow what is seen.
- On small screens a long transcript shows its first 40 lines and a "Show all <n> lines" button. Every line stays in the served HTML, and `#line-…` links still open their line.

The issue suggested folding after the first round. Of 46 battles sampled across the sitemap on 2026-12-25, about two thirds have no usable rounds: a single block, or an "Intro" with nearly every line. A line count works for all of them.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-detail`: section order, the link to the lyrics, and long transcripts on small screens.

## Impact

- `apps/web` only: the battle page, its lyrics panel and their styles. Wide screens keep their two columns and gain the link.
