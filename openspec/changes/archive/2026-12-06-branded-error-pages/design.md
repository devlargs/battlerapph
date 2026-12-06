# Design

## Context

TanStack Router renders a route's own `errorComponent` / `notFoundComponent`, falling back to the router's `defaultErrorComponent` / `defaultNotFoundComponent`, and otherwise to its built-in ones (the raw box and "Not Found" seen today). Detail loaders call `ensureQueryData`, which rethrows the PostgREST error, and turn a `null` result into `notFound()`. SSR already answers 500 for a loader error and 404 for not-found; only the rendering is wrong.

## Goals / Non-Goals

**Goals:** branded pages, frame kept everywhere, no error text shown, statuses unchanged (404/500).

**Non-Goals:** per-page custom error copy; retries or timeouts inside the data layer; the maintenance page.

## Decisions

- **Router defaults, not per-route props.** `defaultErrorComponent` and `defaultNotFoundComponent` on `createTanStackRouter` cover every current and future route; the boundary of the failing route sits inside `_app`'s `Outlet`, so nav and footer stay. Alternative (props on each detail route) is easy to forget on new routes.
- **Root route wraps the pages in `AppShell`.** An unknown top-level address only matches the root route, which renders outside `_app`. The root gets its own `notFoundComponent` / `errorComponent` that render the same page inside `AppShell`; `AppShell` takes optional `children` and renders them in place of `Outlet`.
- **Presentational pages separated from router wiring.** `NotFoundPage` and `ErrorPage({ onRetry })` take no error object at all, so the error text cannot leak; a thin `RouteError` wrapper logs the error (`console.error`) and wires retry to `router.invalidate()` plus the boundary `reset`. A failed query holds no data, so the reloaded loader fetches again. Testable with Testing Library in jsdom.
- Reuse the existing tokens and `label` / `font-display` styles, matching the maintenance page.

## Risks / Trade-offs

- [Errors from a component's own queries (not loaders) also land here] → acceptable; those already show inline `ErrorState` where handled.
- [Watch mode renders the page full-screen without the frame] → it still shows the home link, so the visitor is not stuck.
