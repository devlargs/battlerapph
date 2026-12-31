# Design

## Context

`LocationSelect` (used only by `EventFormDrawer` and `DraftEventRow`) wraps the shared `AsyncSelect`, a Mantine `Select` with server search. The full location form lives in `pages/Locations/components/LocationFormDrawer`, bound to the Locations page zustand store.

## Goals / Non-Goals

**Goals:** create a venue in place in a few seconds and keep the event being edited intact.

**Non-Goals:** editing locations from the Events page; picture upload, map embed, contact details or Complete in the quick form (they stay on the Locations page).

## Decisions

- **Create option inside the dropdown, not a button beside the label.** The admin is already typing the venue name in the field; offering "Add "X" as a new location" right where the search came up empty carries the text over and needs no extra chrome. `AsyncSelect` gets an optional `createOption` (`label(search)`, `onCreate(search)`): it appends a sentinel option, keeps it through filtering with a custom `filter`, and swallows it in `onChange` so the field value never becomes the sentinel. Mantine does not touch the search text on submit when `value` is controlled, so the typed text is still known when `onCreate` fires. Alternative (an "+" `ActionIcon` in `rightSection`) clashes with the clear button and loader already there.
- **Separate small window (`QuickLocationModal`), not the Locations drawer.** The drawer is bound to the Locations page store and asks for nine fields; reusing it would reset that page's store and stack a second right-hand drawer over the event drawer. A Mantine `Modal` stacks cleanly over both the event drawer and the Add multiple events modal. It reuses `useSaveLocation`, `ProvinceSelect` and `validateMapsLink`, so the stored row follows the Locations rules (phone/email "N/A", region from province).
- **Selecting the new location.** `LocationSelect` keeps the created `{id, name}` and adds it to its options so the label shows at once, before the list query refetches.

## Risks / Trade-offs

- [Sentinel value leaks into a form] → `AsyncSelect` never forwards it to `onChange`; covered by a unit test.
- [Duplicate venue names] → the add choice hides the name when it matches an existing one exactly; near duplicates are the admin's call, as on the Locations page.
