# Proposal

## Why

The "Your feedback" section on the settings page grows with a "Load more" button, so a fan with hundreds of corrections ends up with one very long list and no sense of where they are in it. We expect a lot of feedback, so the history needs proper pages.

## What Changes

- The "Your feedback" section shows one page of 20 items at a time, with the site's usual pagination bar under the list: the item count, Prev, the current page out of the total, and Next. "Load more" goes away.
- Changing the status filter goes back to page 1.
- Moving to another page brings the top of the section back into view.
- When withdrawing an item under a status filter takes it off the current page, the page refills from the next one; if the last page empties, the section steps back to the page before it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `user-accounts`: the "Feedback on the settings page" requirement swaps "Load more" for page-by-page pagination.

## Impact

- `apps/web`: `src/hooks/use-my-feedback.ts`, `src/components/MyFeedbackSection.tsx` (reuses `src/components/ui/Pagination.tsx`), its test, `CHANGELOG.md`.
- No database or `packages/data` change: `web_my_feedback` already takes a limit and offset and returns the total count.
