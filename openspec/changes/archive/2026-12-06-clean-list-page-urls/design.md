# Design

## Context

Each list route's `validateSearch` returns every field, defaults included. When the server renders a request whose parsed-and-reserialised search differs from the incoming one, TanStack Router redirects to the normalised URL, so `/battles` becomes `/battles?q=&page=1&...`. Client navigations (`search: (prev) => ({ ...prev, page: 1 })`) also write every field.

## Decisions

- **Strip defaults with the router's `stripSearchParams` search middleware** (`search: { middlewares: [stripSearchParams(DEFAULTS)] }`) on the three routes. It removes any value equal to its default whenever a URL is built, so server normalisation and client links both produce the clean form. The validator still returns a complete object, so components and loaders keep reading `search.page` etc. without null checks.
- **Move validators and defaults to `lib/list-search-params.ts`** (`validateBattlesSearch`, `BATTLES_SEARCH_DEFAULTS`, …). Routes stay thin and the validators become testable under the plain vitest config. Tests cover parsing, fallbacks and that each validator returns its defaults for an empty search.
- **Battles' `league`/`event`** are always empty today; keep them in the type and defaults so they are stripped and existing component code keeps compiling.
- **Smoke check**: `scripts/smoke-routes.mjs` asserts bare addresses answer 200 with zero redirects and that the spelled-out legacy address lands on the bare one.

## Risks

- Middleware runs on link building; if a default is ever changed, old URLs with the old default would keep it in the address. Acceptable.
