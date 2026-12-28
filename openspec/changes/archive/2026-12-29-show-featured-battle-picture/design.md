# Design

## Context

The hero draws the thumbnail at 30% opacity under `--scrim` and `--scrim-flat`. The separate clear thumbnail is hidden below the `lg` breakpoint.

## Goals / Non-Goals

**Goals:** the picture is recognisable at every width and the text stays readable.

**Non-Goals:** a new image size or new design tokens.

## Decisions

- **Show the existing clear picture at every width** instead of lightening the backdrop. Text sits on the backdrop, and thumbnails vary too much in brightness to keep the text readable over a lighter one.
- **Picture first on phones**, so it is in the first screen. From `md` it takes the second column, because the 480px file looks soft when stretched across a tablet.
- **No name bar on the phone picture**: the matchup is directly under it.
- **No backdrop below `lg`**: it would repeat the picture just above it.

## Risks / Trade-offs

- The play link moves down on phones → the picture itself also opens the battle.
