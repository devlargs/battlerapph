# Design

## Context

`profiles.show_feedback` is `not null default false`. Sign-up creates the profile by trigger without naming the column, so the column default decides. The website already reads the stored value and needs no logic change.

## Goals / Non-Goals

**Goals:** new accounts share their feedback; nobody's private feedback becomes public without their action.

**Non-Goals:** changing existing accounts.

## Decisions

- **Change the column default only.** The database is the one place every sign-up path goes through. A default in the client would miss Google sign-ups and could disagree with the stored value.
- **No backfill.** A stored `false` may be a choice or the old default; the two cannot be told apart. On 2026-12-29, 3 private accounts had sent feedback.

## Risks / Trade-offs

- [New users may not know their feedback is public] → the privacy policy and the settings switch both say so, and turning it off works at once.

## Migration Plan

Ship the policy text with the migration. To roll back, set the default to `false` in a new migration.
