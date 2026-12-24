# Tasks

## 1. Page

- [x] 1.1 Split the battle page into video and emcees, lyrics, and the rest, in that order; verify order at 412 px and no gap at 1280 px
- [x] 1.2 Add the "Read the lyrics" link and the heading's scroll margin; verify the heading clears the sticky header

## 2. Long transcripts

- [x] 2.1 Split a transcript at the fold with a pure helper; verify with unit tests
- [x] 2.2 Fold on small screens with the "Show all lines" button; verify button, focus and `#line-…` links in a browser

## 3. Finish

- [x] 3.1 Update the web changelog and CLAUDE.md; verify root tests and typecheck pass
- [x] 3.2 Measure a production build at 412×823 and record it here

Measured on 2026-12-25 on a production build at 412×823 (2.5 screens is 2,057 px):

| Battle | Lines | First lyric line | Lines shown before the button |
| --- | --- | --- | --- |
| Damsa vs Towpher | 394 | 1,614 px | 40 |
| Loonie/Abra vs Shehyee/Smugglaz | 818 | 1,969 px | 40 |
| Sinio vs Shernan | 518 | 1,616 px | 40 |
| Lil Weng vs Mastafeat | 60 | 1,689 px | all, no button |

On Damsa vs Towpher the decision is at 4,227 px. The served HTML has all 394 lines (257 KB); the 818-line page is 434 KB.
