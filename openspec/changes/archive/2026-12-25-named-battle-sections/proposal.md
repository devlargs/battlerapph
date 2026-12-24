# Proposal

## Why

A battle is more than its rounds: the host introduces it first, and the judging and the results come after the last round. The verse editor only accepts round numbers, so those lines are filed under round 1 or the last round, and the website shows them as part of an emcee's round.

## What Changes

- The verse editor offers three named sections next to the numbered rounds, in running order: Intro, R1, R2, R3…, Judging, Results.
- Manage rounds accepts a number or a section name instead of numbers only.
- A verse group's round is picked from the same list instead of typed as a number.
- The website shows a section under its own name in the transcript and in the watch page's round buttons.
- Sections are not counted as rounds in the battle facts and do not become "Round N" video clips.

Out of scope: free-text section names, moving existing lines into sections, and the judges' votes (the judging form is unchanged).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: sections in the round list, the round manager and verse groups.
- `battle-detail`: section headings in the transcript; rounds counted without sections.
- `seo-and-sitemap`: clips are made from numbered rounds only.
- `shared-utils`: one shared set of section numbers, names and labels.

## Impact

- `packages/utils` (new `round` module), `packages/data` (round labels and headings).
- `apps/admin` verse editor; `apps/web` battle facts, clips and verse group names.
- No migration: sections use reserved round numbers in the existing integer columns.
