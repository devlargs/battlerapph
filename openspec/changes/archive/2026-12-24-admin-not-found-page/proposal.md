# Proposal

## Why

Opening an address the admin console does not know (a typo, an old link, a
deleted tournament route) shows React Router's built-in developer screen:
"Unexpected Application Error! 404 Not Found … Hey developer 👋". A crash
inside a console page shows a bare "Error". Neither tells an admin what
happened or how to get back to work.

## What Changes

- An unknown address under `/admin/…` shows a "Page not found" screen inside
  the console (sidebar and header stay), naming the address that missed and
  offering "Go back" and "Open Emcees".
- An unknown address outside `/admin` shows the same screen on its own, with a
  link into the console (which still sends signed-out visitors to sign-in).
- A page that crashes while rendering shows a "This page hit an error" screen
  with the error message, "Reload page" and a link back to the console,
  instead of React Router's developer screen or the bare "Error".

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `admin-access`: adds requirements for unknown addresses and for pages that
  crash, alongside the existing session and navigation rules.

## Impact

- `apps/admin/src/Router.tsx`: catch-all routes and a real `errorElement`.
- New `apps/admin/src/components/RouteStatus/` (the not-found and error
  screens) with tests.
- `apps/admin/CHANGELOG.md`: user-facing line under `[Unreleased]`.
- No database, edge function or dependency changes.
