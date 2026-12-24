# Design

## Context

Two transcripts offer the correction form: the battle page (`BattleLyricsPanel` + `LineCorrectionDrawer`) and watch mode (`LyricsSidebar` + `LineCorrectionPanel`, two line layouts). Both share `useLineCorrections` (send + pending lines) and `useLineCorrectionForm` (draft, submit state, failure). The pencil is drawn by `LineActionPortal` on one line at a time (hovered, focused, open or current).

## Decisions

- **Per-line state lives in `useLineCorrections`.** One map of line id to `sending`, `pending` or `failed` (with the draft and the reason). `send(line, suggested)` returns nothing; the form calls it and closes. Alternative, keeping the promise in the form, cannot outlive the closed form.
- **The loading indicator is drawn by the line row, not by the portal.** The portal draws the pencil on a single line, so a spinner there would vanish when the pointer moves on. The row draws the spinner in the pencil's position while sending, and the portal draws no pencil for that line in the meantime. This also stops a second send for the same line.
- **Failure handling.** The form is gone, so the reason goes to the existing toast (`showError`), the line shows a "Not sent" label where "Pending review" would be, and the hook keeps `{ suggested, failure }` for the line. The form starts from that draft and shows the reason until the visitor edits. A signed-out answer from the server also opens the sign-in dialog, as before.
- **No success toast.** Several quick corrections would stack several identical toasts; the label on the line already confirms each one.
- **Styling stays inside the existing tokens**: spinner in `--fg-muted`, "Not sent" in `--destructive` on `--destructive-soft`, spin stopped under `prefers-reduced-motion`.

## Risks

- A visitor who leaves the page before the answer arrives never sees a failure. The request itself still completes in most cases; accepted.
