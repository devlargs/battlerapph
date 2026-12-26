# Design

## Context

`TranscriptionQueue` (floating button and panel) and `useTranscriptionQueue`
(list in `localStorage`, one worker tab through a Web Lock) exist for Generate
Verse. Generate Details has an in-memory list and an endpoint that answers
once, at the end.

## Decisions

- **Progress comes from Claude Code itself.** `--output-format stream-json
  --verbose` prints each tool call as it happens, and the last line is the same
  result as before. The endpoint becomes NDJSON: `{ step: 'searching', query }`,
  `{ step: 'reading', url }`, then `done` or `error`. Other tool calls and the
  model's text are not passed on. Refusals before the start keep their status.
- **One look, two queues.** The button, popover, header, list and footer move
  to `components/FloatingQueue`, used by both. The two queues use different
  resources (YouTube and Whisper, or Claude), so they run side by side, with
  separate stores and locks.
- **Own store, shared waits.** The verse queue has pauses and steps that emcees
  lack, so a generic queue engine would mostly hold exceptions. Only the abortable
  waits move to `lib/waits.ts`.
- **A dock holds the buttons.** `Layout` renders both in one fixed column at the
  bottom right, so they stack instead of covering each other, and the dock moves
  above the floating video player. Opening one panel closes the other.
- **Unavailable is not failed.** No service or a busy one (409, for example just
  after a stop) keeps the emcee on hold and tries again every 5 seconds. A
  failure Claude reports marks the emcee failed and the next one starts.
- **Stopping** aborts the request, which kills Claude. It is refused once the
  details are being saved.
- **Review** reads the emcee again and opens the Update Emcee drawer.

## Risks

- The stream format belongs to the CLI. An unknown line is ignored, so a change
  would cost the live activity, not the result.
- A reload starts the interrupted emcee over and spends that search again.
