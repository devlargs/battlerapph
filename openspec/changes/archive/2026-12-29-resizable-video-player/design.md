## Context

`components/FloatingVideoPlayer` (Layout, fed by the `useVideoPlayer` store, plain embed iframe, fixed 400 px, bottom-right) and `pages/Verses/components/FloatingYoutubePlayer` (verse editor, YouTube IFrame API through `useYoutubePlayer`, fixed 320 px, draggable with edge docking) duplicate the window chrome.

## Goals / Non-Goals

**Goals:** one window component that owns chrome, dragging, docking, resizing and the stored size; both callers only supply the video surface.

**Non-Goals:** remembering the position; changing how videos are chosen, played or seeked; free (non-16:9) resizing.

## Decisions

- **`components/YoutubeFloater/YoutubeFloater.tsx` takes the video as `children`.** The two callers need different video surfaces (a plain embed that autoplays and swaps on a new id, versus the IFrame API player the editor seeks and listens to), so the window does not own the player. Alternative: move both to the IFrame API; rejected, it changes the Battles player's playback for no gain and the API replaces its container node, which is fragile on id changes.
- **Width is the only stored value**; height is `header + width * 9/16`. Stored under `localStorage['admin:video-player-width']`, read once per mount and written when a resize ends (and per keyboard step). A small zustand store keeps mounted windows in step within the tab.
- **Inner-corner handle.** The window is anchored by `left`/`right` when docked, so growing from the inner bottom corner keeps the docked edge fixed. Pointer capture on the handle plus `pointer-events: none` on the video while dragging or resizing, so the iframe does not swallow pointer moves.
- **Clamp on render, not on save.** The stored width is clamped to the viewport when drawn, so a small window does not overwrite the admin's preferred size.
- Callers: Layout renders `PlayingVideo` (store → window + embed), the verse editor renders `BattleVideo` (IFrame API → window). Both are video surfaces, not windows.

## Risks / Trade-offs

- [localStorage unavailable or junk] → read in try/catch, fall back to the default width when not a finite number.
- [Window taller than a short screen after resize] → the vertical position is clamped after every resize and on window resize.
