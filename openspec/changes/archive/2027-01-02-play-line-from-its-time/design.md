# Design

## Context

A row's button has three states: playing (pause), paused on this line (resume) and other (seek to the line's time). `useYoutubePlayer` remembers where it paused only for the second one.

## Goals / Non-Goals

**Goals:** play always starts at the line's time. **Non-Goals:** changing the player's own controls, which still resume from where the video stopped, or how lines are followed and ticked.

## Decisions

- Remove the paused state and `resume` from the player hook, the context and the row, instead of making `resume` seek. Two states are left: pause, or `seekTo(line.timestamp)`.
- `usePlayingLine` returns the time of the line being said, or null while the video does not play.

## Risks / Trade-offs

- [A long line cannot be resumed midway from its button] → the player's own play button still does that.
