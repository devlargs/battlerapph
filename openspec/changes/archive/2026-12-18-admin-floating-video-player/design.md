# Design

## Context

`BattleNameLink` (apps/admin/src/pages/Battles/components) renders an `Anchor` to `youtubeWatchUrl(videoId)` with `target="_blank"`. It sits deep inside `BattlesTable`, so the player state must be reachable without prop drilling. The admin's Caddy CSP already allows `frame-src https://www.youtube.com https://www.youtube-nocookie.com`.

## Goals / Non-Goals

**Goals:** one floating player, replaced on each click, closable, with the list usable behind it.

**Non-Goals:** no playlists or history, no resume position, no use of the YouTube iframe JS API, no change to the public website.

## Decisions

- **Shared zustand store** (`src/store/useVideoPlayer.ts`) holding `{ video: { videoId, title } | null, play, close }`. zustand is already used; alternatives (React context, prop drilling) add wiring for no gain.
- **Player mounted once in `Layout`**, so there is only ever one instance and it survives moving between console pages. Mounting it in the Battles page would close it on navigation.
- **Plain iframe** to `https://www.youtube.com/embed/<id>?autoplay=1`, keyed by `videoId` so a new click reloads the frame with the new video. No iframe API is needed.
- **Fixed-position Mantine `Paper`** at the bottom-right, 16:9, about 400 px wide (full width minus margins on small screens), above the app shell (`z-index` above the navbar), with the battle name and a close button. Not a modal, so the list stays clickable.
- **Link keeps its `href`** to the watch URL (so middle-click / copy link still work) but a plain left click calls `preventDefault()` and `play()`. Clicks with a modifier key fall through to the browser default.

## Risks / Trade-offs

- [Some videos disallow embedding] → the YouTube frame shows its own "watch on YouTube" message; acceptable.
- [Player covers the bottom-right of the table] → it is small and closable.
