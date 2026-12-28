# Proposal

## Why

Showing feedback as sent before the server answers is meant for lyric line corrections only: the video may be playing while the visitor sends one, so they should not have to wait. The suggestion forms open over the page and have no such need, but `optimistic-feedback-sending` changed them too.

## What Changes

- The suggestion forms (emcee edits, lineup corrections, facts corrections) go back to showing "Sending…" and confirming only once the server accepts the suggestion.
- Lyric line corrections keep showing "Pending review" at once.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `feedback-and-contact`: removes the rules that suggestion forms confirm at once and send in the background

## Impact

- `apps/web`: the three suggestion dialogs, their hooks and tests return to their earlier code; `use-background-send.ts` is deleted
- `lyric-corrections` is unchanged
- No new dependency, environment variable or migration
