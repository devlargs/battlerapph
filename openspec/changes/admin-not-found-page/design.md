# Design

## Context

`apps/admin/src/Router.tsx` has two top-level routes: `/admin` (AuthGuard +
Layout, with absolute-path children) and `/` (sign-in). There is no catch-all
route, so React Router v7 throws a 404 that reaches its default error element
(the "Hey developer" screen). The `/admin` route's `errorElement` is a bare
`<div>Error</div>`.

## Goals / Non-Goals

**Goals:** a not-found screen that keeps admins inside the console when they
are signed in; a crash screen that shows what broke; both in the existing
Mantine theme, light and dark.

**Non-Goals:** error reporting to a third-party service; changing the public
website's 404; a redesign of the console shell.

## Decisions

- **Two catch-alls.** `/admin/*` as a child of the `/admin` route renders the
  not-found screen inside AuthGuard + Layout, so the sidebar stays and the
  session rule (signed out → sign-in) still applies for free. A top-level `*`
  renders the standalone variant for everything else. Alternative: one
  top-level `*` only — loses the sidebar and skips AuthGuard.
- **One `RouteError` element on both top-level routes.** It reads
  `useRouteError()`; a 404 route response renders the not-found screen, any
  other error renders the crash screen. Being an `errorElement`, it replaces
  the whole route, so it renders standalone (no Layout, whose own code may be
  what crashed).
- **Shared `RouteStatus` layout.** One small component draws both screens: a
  mono status line (`404` / `Error`) above a plain-language title, the missed
  address or the error message in a code block, then actions. Left-aligned in
  a narrow column, no illustrations, no gradient "404" numeral — it should
  read like the rest of the console, not a marketing page. Colours come from
  Mantine theme values only (`c="dimmed"`, default `Code`, default/light
  button variants), so light and dark both work without new tokens.
- **Actions.** "Go back" uses `navigate(-1)` and is hidden when there is no
  history to go back to (`window.history.length <= 1`); the primary link goes
  to `/admin` (Emcees). The crash screen's "Reload page" calls
  `window.location.reload()` because the route tree may be in a bad state.

## Risks / Trade-offs

- [The crash message may be technical] → it is an internal tool used by a
  handful of admins; the raw message helps them report it.
