# Tasks

## 1. Light server page

- [x] 1.1 Loader returns only the head and frame fields and keeps the battle out of the embedded data; verify in served HTML
- [x] 1.2 Loading frame with the battle links, shown on the server and until the lyrics load; verify served HTML has the links and is under 50 KB
- [x] 1.3 `<main>` around watch mode; verify exactly one in served HTML
- [x] 1.4 Changelog and `apps/web/CLAUDE.md`

## 2. Checks

- [x] 2.1 In a production build: lyrics load, `?t=` lands on its line, coming from the battle page works, no hydration or CSP errors, phone and desktop widths
- [x] 2.2 404, 301, `noindex` and canonical unchanged; root tests and typecheck pass
