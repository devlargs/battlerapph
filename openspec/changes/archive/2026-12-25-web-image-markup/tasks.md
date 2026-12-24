# Tasks

## 1. Building blocks

- [x] 1.1 Add `youtubeCardThumbnailUrl` (mqdefault) to `packages/utils/src/youtube.ts` with a test
- [x] 1.2 Add `apps/web/src/components/ui/Img.tsx` (required alt, width, height; lazy + async by default; `priority`, `eager`, `decorative`)

## 2. Components

- [x] 2.1 Move every `<img>` in the web components to `Img` with real alt text, dimensions and the right priority; card thumbnails use `youtubeCardThumbnailUrl`
- [x] 2.2 Add `src/lib/content-images.test.ts` that fails on a raw `<img>` or empty `alt` in components

## 3. Verification

- [x] 3.1 Build and serve the app; check with `curl` that every `<img>` has width/height and the battle page preloads only first-screen images
- [x] 3.2 CHANGELOG lines in `apps/web/CHANGELOG.md` (and `packages/utils` if it keeps one); `npm run test` and `npm run typecheck` pass from the root
