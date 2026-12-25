# Design

## Context

The dev server transcribes (one job at a time, 409 otherwise) and kills its
tools when the request closes. The browser reads the battle, formats the lines
and saves them with the signed-in user's session. So a tab must be open, and
whatever aborts its request aborts the job. Vite also reloads the page by
itself when the dev server restarts.

## Goals / Non-Goals

**Goals:** an unattended queue that nothing short of closing the console or
the computer stops for good.

**Non-Goals:** parallel transcriptions, reordering the queue, a queue shared
between computers, running with no console tab open.

## Decisions

### 1. The queue stays in the browser
Saving needs the user's session, and the dev server has none. A server-side
queue would need a service role key on the machine or a second hand-off step.
The endpoint contract does not change.

### 2. `localStorage` is the queue, the zustand store mirrors it
Each change reads the stored list, applies itself and writes it back, so tabs
do not overwrite each other. Other tabs follow through the `storage` event.
*Alternative:* zustand's `persist`, which writes a tab's whole, possibly stale,
copy.

### 3. One runner across tabs, held by a Web Lock
The layout mounts the runner for a superadmin. It takes the
`battlerapph:transcription-queue` lock and works through the list; other tabs
wait for the lock and take over when that tab closes. Chrome also does not
freeze a background tab that holds a lock. On taking the lock, an entry left
`running` goes back to `waiting` in its place.

The runner watches the list: when its entry is gone or no longer `running` it
aborts the request. So Stop is just removing the entry, from any tab.

### 4. Unreachable is not a failure
A dropped connection, a missing endpoint or a 409 throws
`TranscriptionUnavailableError`. The runner notes the reason on the entry and
tries again after 5 seconds, for as long as it takes. Otherwise one dev-server
restart would fail the whole queue in seconds, and the 409 right after a reload
(the old job still being killed) would fail a battle. All other errors mark the
battle failed and the runner goes on.

### 5. No confirmation
Lining up ten battles would mean ten dialogs. A wrong click is undone with
Stop or Remove, and only an Empty, unpublished battle is ever written.

### 6. Floating button and panel
A pill at the bottom right (the query devtools hold the bottom left), above
the floating video player when that is open. The panel is a non-modal popover
that stays open while the page is used, so battles can be seen arriving in it.
It uses the console's own Mantine colours and type. It sits in the layout
behind `import.meta.env.DEV`, so builds drop it.

### 7. `caffeinate` on macOS
While a job runs the plugin keeps `caffeinate -i -w <dev server pid>` running.
It ships with macOS and ends with the dev server. Elsewhere, or if it cannot
start, nothing happens. The screen may still turn off.

## Risks / Trade-offs

- [Closing a laptop's lid still sleeps it] → documented in the README.
- [An interrupted battle starts from zero] → a few minutes lost at most.
- [Chrome may discard a tab under memory pressure] → the queue resumes when the
  tab is opened again.
- [YouTube refuses downloads after many battles] → those are marked failed with
  yt-dlp's reason, and Retry failed queues them all again.
