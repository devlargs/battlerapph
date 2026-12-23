# Proposal

## Why

Tournament pictures are wide banners (about 2:1), but the tournaments list squeezes them into tall 3:4 cards and crops them to fit. Most of each banner is cut off, so the tournament titles in the artwork can barely be read.

## What Changes

- `/tournaments` lays tournaments out as wide banner cards: one across on phones, two on tablets and laptops, three on large screens.
- Each card shows the whole tournament picture in a 2:1 frame without cropping or zooming.
- The "Ongoing" badge moves off the picture into the card's details, so it no longer covers the artwork; the status label shows in the accent colour while a tournament is ongoing.
- Loading placeholders match the new card shape.
- Filters, sort order, champion plate and links are unchanged.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `tournament-pages`: the "Tournament list" requirement now states the list shows each tournament's whole picture, uncropped, in a grid of wide cards.

## Impact

- `apps/web/src/components/Tournaments.tsx` only. No data, query or schema changes.
- `apps/web/CHANGELOG.md` gets an `[Unreleased]` line.
