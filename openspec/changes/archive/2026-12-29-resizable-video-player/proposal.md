## Why

The admin console has two separate floating YouTube players: the one the Battles list (and Add multiple battles) opens, and the one in the verse editor. They look and behave differently, neither can be resized, and a fixed size is either too small to follow a battle or too big next to the editor.

## What Changes

- One floating YouTube window for the whole admin console. The Battles list player and the verse editor player both use it, with the same header, close button, dragging and edge docking.
- The window can be resized from its inner bottom corner (pointer or keyboard). It keeps a 16:9 picture.
- The chosen size is remembered in the browser and used by every page that shows the window, also after a reload.
- The Battles list player can now be dragged and docks to the left or right edge, like the verse editor player.

## Capabilities

### New Capabilities
- `admin-video-player`: the admin console's floating YouTube window: where it appears, moving, resizing, the remembered size and closing.

### Modified Capabilities
<!-- none: battle-management's floating player requirements still hold as written -->

## Impact

- `apps/admin/src/components/YoutubeFloater/` (new shared window), `components/FloatingVideoPlayer/` and `pages/Verses/components/FloatingYoutubePlayer.*` replaced by it.
- `components/Layout/Layout.tsx`, `pages/Verses/context/BattleVersesYoutubeContext.tsx`.
- New `localStorage` key `admin:video-player-width`. No database, API or dependency change.
