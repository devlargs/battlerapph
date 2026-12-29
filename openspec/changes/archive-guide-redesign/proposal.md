# Proposal

## Why

"Inside the archive" on the home page is six equal blocks of grey text in two columns. Its topic headings are the same size as the section heading, nothing is more important than anything else, and the eight links to the rest of the site are buried in sentences. It could belong to any website.

## What Changes

- The definition of a rap battle opens the section, set large as two sides trading turns in the same blue and red the featured battle uses, then the judges' vote.
- "Read the lyrics" leads the topics below it. Topics are grouped by meaning: the words (lyrics, corrections) on one side, the people and nights (emcees, events) on the other.
- Links to other pages move out of the sentences into their own full-width rows, easy to see and to tap.
- "Who runs it" closes the section.
- Text keeps its facts, topic headings and all eight links. Sentences change only where a link moved out of them.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `home-page`: new "Archive guide layout" requirement. "Archive guide" (text and links) stays as it is.

## Impact

- `apps/web`: `components/ArchiveGuide.tsx` and its test, `CHANGELOG.md`, `.hallmark/log.json`.
- No data, dependency, token, migration or environment variable.
