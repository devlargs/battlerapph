# Design

## Context

Lines have a start time but no end time, so a break can only be inferred from the distance to the next line. In 40 battles (21,143 gaps) the median is 3 s, 95% are under 9 s, and 8.3 per battle are 15 s or longer.

## Decisions

- **A break is 15 s or more** between a line's time and the next line's. A lower limit (10 s) would show the button about 24 times per battle, often over slow bars.
- **Shown from 8 s after the line's time**, so the line itself is not cut off, **until 3 s before the next line**, when skipping gains nothing. The shortest break still shows it for 4 s.
- **The next line skips round markers and, with an emcee filter, other emcees' lines**, as the intro button does.
- **Scrolled away wins.** While the line being said is out of view the button keeps scrolling back to it without moving the video. Once it is in view, the skip is offered.
- **Same button, "ahead" icon**, as in the intro. No new look.
- The rule is a pure function in `apps/web/src/lib`.

## Risks

- A bar that really lasts more than 8 s before a break can show the button early. It is only an offer; nothing is skipped by itself.
