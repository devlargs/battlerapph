# Design

## Context

`PageHeader` takes a `leftFilter` node; Emcees passes a segmented control plus a `Chip`, Battles a segmented control plus a `Switch`. The admin uses Mantine 8 with the default theme, so the panel is built from Mantine parts and adds no colours or fonts.

## Goals / Non-Goals

**Goals:** one control for every on/off list filter; adding a toggle is one array entry on the page.

**Non-Goals:** moving All/Complete/Incomplete, search or rows-per-page; persisting filters across reloads; a filter builder with fields and operators.

## Decisions

- **Popover from a header button, not an inline collapsible row.** The header stays one line and the table does not jump when the panel opens. The button carries a count badge so active filters stay visible while the panel is closed. An inline row was rejected because it pushes the table down for one or two switches.
- **`PageHeader` gets `advancedFilters?: AdvancedFilter[]`** (`key`, `label`, `description`, `checked`, `onChange`). The header renders the button next to `leftFilter` only when the array is non-empty. Pages keep owning the state in their zustand stores.
- **"Most battles" stays an ordering stored as `sortBy`/`sortOrder`** and is only presented as a toggle, as today.
- **"No picture" means an empty Image cell**: `image` and `image_source` both null or empty, matching what the table shows. In the database today 259 emcees have neither and 162 have only a source link; counting the link-only ones would list emcees whose picture is visible in the table.
- The filter is a PostgREST `or` pair on the existing query; `listFields` gets `noPicture: ['image', 'imageSource']` so an edit that adds a picture refetches.

## Risks / Trade-offs

- Toggles are one click further away. The count badge and immediate apply keep that cheap.
