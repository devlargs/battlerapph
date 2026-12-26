# Proposal

## Why

Lighthouse scores the home page 77 for Best Practices because the browser sends third-party cookies with the pictures on it: 9 YouTube thumbnails from `img.youtube.com` and 13 emcee portraits from `www.fliptop.com.ph`. Those cookies also let the two sites recognise a visitor who only looked at our page.

## What Changes

- Video thumbnails come from `i.ytimg.com`, YouTube's picture host, which holds no YouTube account cookies. The pictures are the same.
- Every website response asks the browser to fetch other sites' pictures and scripts without cookies (`Document-Isolation-Policy: isolate-and-credentialless`).
- The early connection the page opens for thumbnails goes to the new host.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `shared-utils`: the thumbnail address uses `i.ytimg.com`.
- `security-headers`: site responses keep cookies out of requests for other sites' pictures.

## Impact

- `packages/utils`: `youtube.ts` and its tests; the website and the mobile app get the new address.
- `apps/web`: `lib/security-headers.ts`, `routes/__root.tsx`, tests, `CLAUDE.md`, `CHANGELOG.md`. Share images, structured data and the video sitemap name the new host too.
- No new dependency, environment variable or stored picture.
