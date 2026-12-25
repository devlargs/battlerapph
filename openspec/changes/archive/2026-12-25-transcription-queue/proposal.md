# Proposal

## Why

Generate Verse blocks the console: its progress modal covers the page, every
other Generate Verse button is disabled, and leaving or reloading the page
loses the run. A superadmin with hundreds of Empty battles has to sit by and
start them one at a time. They should be able to line up many battles, walk
away and come back to finished drafts.

## What Changes

- Generate Verse no longer opens a blocking modal or disables other rows. The
  console stays fully usable, on any page, while a battle is transcribed.
- A **transcription queue**: while something is being generated, the button on
  the other Empty battles reads **Add to queue**. Battles are transcribed one
  at a time, in the order they were added, and a failed one does not hold up
  the rest.
- A **floating button** on every admin page, shown while the queue has
  battles. It opens a panel with the battle in progress and its step, the
  waiting ones, and the finished and failed ones. From there a battle can be
  stopped, removed, retried or opened in the editor.
- The queue survives moving between pages, a page reload and a dev server
  restart. An interrupted battle starts over by itself.
- The confirmation before generating is removed. Adding a battle can be undone
  from the panel, and generating only ever drafts an Empty battle.
- On macOS the computer is kept from going to sleep by itself while a battle
  is being transcribed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-generation`: the confirm-and-watch flow with a single run is replaced
  by a queue with a floating button and panel. The verses version is read when
  a battle's turn starts instead of when it is clicked.

## Impact

- `apps/admin`: the Generate Verse store, button and API module, the shared
  layout (floating button), the dev-server plugin (keep awake), tests, docs and
  changelog.
- Still local development only. Production and staging builds contain none of it.
- No migration, no new dependency, no new environment variable.
