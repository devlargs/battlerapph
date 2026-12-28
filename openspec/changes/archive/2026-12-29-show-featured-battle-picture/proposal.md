# Proposal

## Why

On phones and tablets the home page's battle of the month shows its picture only as a backdrop under two dark layers, so it is barely visible. The clear picture beside the matchup appears on wide screens only.

## What Changes

- The featured battle shows its video picture clearly at every screen width: above the matchup on phones, beside it from tablet width up.
- The dark backdrop stays on wide screens only, where the clear picture already sits next to it.
- Out of scope: the mobile app and which picture is used.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `home-page`: the "Featured battle of the month" requirement says the picture is shown clearly at every width.

## Impact

- `apps/web/src/components/Home.tsx` and the web changelog. No data, dependency or environment change.
