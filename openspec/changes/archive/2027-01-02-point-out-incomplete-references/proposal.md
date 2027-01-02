# Proposal

## Why

When a reference is not filled in, the verse editor refuses to save and only says "Line references need both a target battle and target line before saving." A battle has hundreds of lines, and nothing says which one is meant. The line itself shows a normal-looking "Line 00" chip. The message is also wrong for other references: an emcee highlight without an emcee gives the same text.

## What Changes

- The message names the line or verse group, the reference, and what is missing.
- **Save** takes the admin there: it scrolls to the line and opens the reference window, with the empty fields marked.
- The same jump is offered by a **Show me** button next to the save status, for automatic saves.
- A line or verse group with an unfinished reference is marked red, and its chip says what is missing.
- The highlight reference form no longer adds a reference that is not filled in.
- A line without a speaker or text is named and shown the same way.

The old message in the "Reference rules" requirement is replaced.

Out of scope: unfinished references still stop the save, and the window still adds an empty reference to fill in.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: how the editor reports what stops a save.

## Impact

- `apps/admin/src/pages/Verses`: the page, workspace, line row, reference forms, groups sidebar and `lib/references.ts`, with tests.
- Docs: `apps/admin/CLAUDE.md`, `apps/admin/CHANGELOG.md`.
- No migration, API change, new dependency or website change.
