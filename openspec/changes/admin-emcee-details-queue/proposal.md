# Proposal

## Why

**Generate Details** takes a minute or more per emcee and shows only a spinner
in the row. The superadmin cannot tell what it is doing, what is waiting or
what came out, and a reload loses the emcees that were waiting. Generate Verse
already solves this with a floating button, a panel and a queue.

## What Changes

- A floating **Details** button and panel, like the one of Generate Verse, on
  every page of the local console. It lists each emcee with what is happening
  right now (the web search or the page being read, and the elapsed time), its
  place in the queue, the details that were added, or why it failed.
- While an emcee is being generated or waiting, the row action of the others
  reads **Add to queue**. A queued emcee's button opens the panel.
- The panel can stop, remove and retry emcees, open a finished one for review,
  and clear what is finished.
- The queue survives a reload and is shared by all tabs, one emcee at a time.
- Results and failures are shown in the panel instead of passing messages.

Out of scope: generating for many emcees with one click, one queue for verses
and details together, and which details are accepted.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `emcee-management`: Generate Details gets a queue with a floating button and panel; its results and failures are reported there.

## Impact

- `apps/admin`: the generate-emcee dev plugin (streams progress), its API
  module, store and row button, a new panel, the shared look of the two
  floating panels, `Layout`, tests, README, `CLAUDE.md` and changelog.
- Local development only; builds contain none of it. No dependency,
  environment variable or migration.
