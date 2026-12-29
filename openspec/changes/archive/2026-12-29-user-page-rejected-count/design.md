# Design

## Context

`web_user_feedback` counts sent and approved items from the same `shared` set that feeds the list, so private users get zeros and withdrawn items and corrections to hidden lines are left out.

## Goals / Non-Goals

**Goals:** a rejected count that follows the same privacy rules as the other two.

**Non-Goals:** a pending count, or filters on the page.

## Decisions

- **Count in the database function.** The page holds only 20 items, so the client cannot count. The count reads the same `shared` set, so it cannot reveal more than the list does.
- **Same style as the other counts, always shown, zero included.** The label carries the meaning; a warning colour would single out a person's rejected work.

## Risks / Trade-offs

- [The website reads a field the old function lacks] → apply the migration before the website deploys. The added field does not affect the website that is live now.

## Migration Plan

Apply the migration, then deploy the website. To roll back, remove the number from the page; the extra field can stay.
