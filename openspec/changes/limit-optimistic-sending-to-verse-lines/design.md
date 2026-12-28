# Design

## Decisions

- Restore the dialogs, their hooks and tests from the commit before `optimistic-feedback-sending` instead of rewriting them, so they behave exactly as before.
- Delete `use-background-send.ts`; lyric corrections never used it.
