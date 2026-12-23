# Design

## Context

Each admin list page keeps its list state (search, page, limit, sort, filters) and its drawer/modal state in one zustand store per page. The search box lives in `PageHeader` and holds its own text in local state, pushing the debounced value to the store with `onSearch`; it never reads the store back. Every drawer or modal calls its store's `reset*Store()` on close (saving closes the drawer the same way), and those functions also set `searchValue: ''` (Contacts and Feedbacks also reset `page`, `sortBy`, `sortOrder` and their filters). The store and the box then disagree. The battle drawer also calls `resetEmceeStore()` to clear its emcee picker, which clears the Emcees page's search.

## Goals / Non-Goals

**Goals:**
- `reset*Store()` resets only drawer/modal state, so list state survives closing and saving.

**Non-Goals:**
- Making `PageHeader` a controlled input or persisting list state across page navigation or reloads. Navigating away unmounts `PageHeader`; it remounts empty and pushes `''`, so the store and the box stay in step as they do today.

## Decisions

- **Drop list fields from the reset functions rather than make the search box controlled.** The list state belongs to the page, not the drawer, and a reset that leaves it alone fixes search, page, sort and filters in one place. Making `PageHeader` read `searchValue` from the store would fix only the search box display while still throwing away the admin's search, and would mean changing every page's props.
- **Keep the reset function names and call sites.** Only the fields they set change; no component edits are needed.

## Risks / Trade-offs

- [After saving, the edited record may no longer match the search (for example a renamed battle)] → It drops out of the filtered list, which is what the search box says; the success toast confirms the save.
