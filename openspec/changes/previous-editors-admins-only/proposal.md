# Proposal

## Why

The "previous editors" credit for a page lists whoever last updated an approved feedback, without checking their role. It is meant to credit the admins who approved earlier edits, so anyone else who touched a feedback row (for example a former admin since demoted) should not be listed.

## What Changes

- The previous-editors list for a page only includes people whose current role is admin or superadmin.
- Everything else stays the same: the newest approval is skipped, up to 50 earlier approvals are considered, and at most 3 editors are returned, most recent first.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `feedback-and-contact`: adds the previous-editors credit, limited to admins and superadmins. It was not in the baseline because no page shows it yet.

## Impact

- New migration replacing `web_previous_editors` plus a check in `tools/src/migration-checks/web.mjs`.
- No app code calls the function today.
