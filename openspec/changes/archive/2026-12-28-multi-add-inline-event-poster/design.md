# Design

## Context

`EventSelect` is shared by three forms and gives its parent only the event's id. The window is 1120 px wide and its event and lineup fields do not need all of it.

## Decisions

- The poster sits in a second column rather than under the field, so it does not push the lineup down and can be read while typing. Under 48em it is one column, with the poster between the event and the lineup.
- A new `EventPoster` reads the event with `useEventQuery`, so `EventSelect` keeps its plain id interface. This costs one small request per pick.
- The poster uses the full `image`, since the emcee names on it must be readable, over the already small `card_image` until it has loaded.
- `EventSelect` gets a `pictureInField` option, on by default, so the other forms do not change.

## Risks / Trade-offs

- A tall poster makes the top of the window taller than its fields → its height is capped at 520 px or 70% of the screen, scaled and never cropped.
