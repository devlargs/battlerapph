# Design

## Context

`resolveSyllableSpans` builds the draft syllables and hardcodes `color: 'red'`. The picker draws its swatches from `RHYME_COLORS`.

## Goals / Non-Goals

**Goals:** default colours follow the swatch order.

**Non-Goals:** changing saved tags or the picker's look.

## Decisions

- Take the colour from `RHYME_COLORS` by the syllable's index, modulo the palette length. The defaults then always match the order the swatches are shown in, and a phrase longer than the palette still gets valid colours.

## Risks / Trade-offs

- An eighth syllable shares the first colour → the admin can change it, and phrases that long are rare.
