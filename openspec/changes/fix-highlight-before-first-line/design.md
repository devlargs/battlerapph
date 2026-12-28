# Design

## Context

`getActiveLineIndex` in `packages/data` starts from index 0, so any time before the first line returns the first line. Web and mobile both use it.

## Goals / Non-Goals

**Goals:** nothing is marked as being said before the first line, on web and mobile.

**Non-Goals:** end times for lines; changes to the emcee filter's skipping.

## Decisions

- `getActiveLineIndex` returns `null` before the first line, rather than `-1`, so the type checker finds every caller. `getEffectiveActiveIndex` passes the `null` through.
- The distance fade counts from just above the first line when nothing is active. Treating every line as far away would dim the whole panel during the intro.
- The navigation bar still lists round 1 and its first emcee, as buttons to jump to, but marks neither as active.
- The emcee filter keeps treating the intro as the first line, so choosing an emcee during the intro still jumps to their first line.
- A start time `t` before the first line has no line to land on, so the lyrics stay at the top and the one-time landing counts as done.

## Risks / Trade-offs

- During a long break between rounds the last line stays highlighted. Fixing that needs end times in the data.
