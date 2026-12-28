# Design

## Context

A speaker's `mcIndex` is both the key of the saved emcee filter and the source of their colour. Transcripts credit either single emcees or a side ("Shehyee/Smugglaz"), while winners are recorded per emcee.

## Goals / Non-Goals

**Goals:**
- Watch mode and the battle page's emcee cards agree on what blue and red mean.
- Every speaker of a round can be reached with a mouse, by touch and by keyboard.

**Non-Goals:**
- The mobile app, which does not colour speakers.
- Changing the order of emcees or judges.

## Decisions

- **Colour is separate from `mcIndex`.** Outcomes ("won", "lost" or none) are worked out per voice and looked up by `mcIndex`. Reordering the voices instead would change the emcee filter.
- **Neutral without a visible result.** Keeping blue and red by listing order would make an undecided battle look decided, and would look like a spoiler with Hide results on. The battle page already goes neutral in both cases.
- **Buttons rather than wrapping.** A round can have dozens of speaker changes; wrapped rows would push the lyrics off the screen, most of all on phones. The buttons sit beside the "Speaking" label so they never cover a name, and only show when the row overflows. Touch screens already swipe the row and have no width to spare beside the label, so they do not get the buttons.
- **The row follows playback only when the speaker changes**, so it does not fight a visitor who moves it by hand.

## Risks / Trade-offs

- Undecided and promo battles lose their blue and red names. The names themselves and the highlight of the current speaker still tell emcees apart.
