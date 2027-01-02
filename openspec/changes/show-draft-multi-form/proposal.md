# Proposal

## Why

A draft multi can be corrected in the review, but admins do not find it. The form opens below its row and the list does not scroll to it: in Chrome at 700 by 800 pixels, none of it is visible when it is opened from the lowest row. Also, the button says "Correct", which reads as "this one is right".

## What Changes

- Opening the form scrolls the list so that the form can be seen.
- The button is called **Edit** and has a pencil, like the one for a saved multi.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: correcting a draft in the review.

## Impact

- `apps/admin/src/pages/Verses/components/ReviewMultisModal.tsx`, its tests and the changelog. No new dependency.
