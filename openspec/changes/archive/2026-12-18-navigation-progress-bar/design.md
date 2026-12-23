## Context

The web app uses TanStack Router (with `defaultPreload: 'intent'`); route loaders prefetch data, so a client-side navigation stays on the old page until loaders finish. The router exposes this as `useRouterState({ select: s => s.status })` (`'pending'` while loading, `'idle'` otherwise).

## Goals / Non-Goals

**Goals:** a top-of-window bar during pending client navigations; no flicker for instant ones; theme-aware colours.
**Non-Goals:** admin console (react-router SPA without loaders, navigation is instant); progress for in-page data fetches.

## Decisions

- **Library: `nprogress`** — requested by name; ~2 KB, no env vars. Its stylesheet is not imported; a small rule set in `styles.css` uses `var(--accent)` so it follows light/dark themes. The spinner is turned off (`showSpinner: false`).
- **Trigger:** a `NavigationProgress` component in the root document watches router status. On `pending` it starts a 150 ms timer that calls `NProgress.start()`; on `idle` it clears the timer and calls `NProgress.done()`. Fast navigations never start the bar.
- **CSP:** nprogress sets styles through the CSSOM (`element.style`), which the site's `style-src` allows; no inline `<style>` is injected.
- **SSR:** the component only runs effects in the browser; nothing renders on the server.

## Risks / Trade-offs

- A navigation stuck pending leaves the bar trickling — acceptable, it reflects reality.
