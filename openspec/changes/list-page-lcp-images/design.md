# Design

## Context

`Img` is lazy unless given `priority` (eager and `fetchpriority="high"`) or `eager`. None of the four list pages passes either. React also emits a head preload for each eager picture it renders on the server, so an eager picture is always downloaded, even below the first screen.

## Goals / Non-Goals

**Goals:** the LCP picture of `/battles`, `/emcees` and `/locations` is discoverable in the server HTML and requested first.

**Non-Goals:** smaller picture files, other hosts' speed, and the emcee faces beside the first battle, which stay lazy.

## Decisions

- **The first card with a picture gets `priority`**, not simply the first card: a card without one shows an icon, and the next picture is then the largest.
- **"First row" means the row on a phone**: two cards on `/emcees` and `/events`, one on `/locations`. The server does not know the screen width, and making a desktop row of four to six eager would preload pictures below a phone's first screen, competing with the LCP picture. On wide screens the rest of the row stays lazy, as today.
- **`/events` gets `eager` without `priority`**, as the issue asks: its first row is two small posters of equal size.

## Risks / Trade-offs

- When the leading cards have no picture, the priority picture can be below the first screen → one extra small download, rare.
