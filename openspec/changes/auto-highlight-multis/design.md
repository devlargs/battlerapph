# Design

## Context

- `lib/multis.ts` (pure) splits text into syllables, guesses a vowel for each and colours a multi after the ones it rhymes with. `MultiForm.tsx` is the only way to make one.
- The editor saves one second after a line edit (`BattleVersesPage.tsx`, `runSave`), and with the Save button. Both store everything in the editor.
- `battles.rhyme_tags` is sent to the public as it is by the site's functions.
- Saving checks that each syllable's position covers its word and fails otherwise (`normalizeRhymeTags`). So typing one word before a multi blocks every save until the tag is deleted.

Measured on the 89 saved tags with a throwaway prototype (no speaker or round limit):

- 79 end their line, and 87 rhyme with a multi on the same or the next line.
- Anywhere in the line, 3 or more syllables: 82-92% of all lines are flagged. Unusable, because there are only three distinct sounds (A, E/I, O/U).
- Line endings, up to 2 lines apart: at 3 syllables 69% of the tags are found and 43% of lines flagged; at 4 syllables 61% and 28%.
- Current syllable splits match 80 of the 89 tags.

Measured again with the finished finder (same speaker and round, first entries loaded), read-only on the same 89 tags:

| Shortest draft | Tags found | Lines flagged |
| --- | --- | --- |
| 3 syllables | 65 (73%) | 41% |
| 4 syllables | 59 (66%) | 27% |

3 is kept. 4 flags fewer lines but misses 6 more saved tags, and unticking a wrong draft is quicker than tagging a missed one; "imagery" itself has only three syllables. All four battles together take about 0.1 s.

Nearly all lines with tags are in one battle, and untagged lines may hold real multis, so these are a starting point and not an accuracy figure.

## Goals / Non-Goals

**Goals:** drafts good enough that checking is quicker than tagging; corrections that carry over to other battles; nothing unapproved stored.

**Non-Goals:** finding every multi; drafts shared between admins or kept after the editor closes.

## Decisions

- **Review after the save, not before it.** With automatic saving, a window that holds the save back would appear at every pause in typing, or lyrics would stay unsaved. The lyrics are saved first and the drafts wait. Only the Save button opens the review, because pressing it is a pause the admin chose.
- **Drafts live in the editor's memory only.** Storing them in `rhyme_tags` would publish them, and a second column needs its own rules. They can be worked out again at any time with Find multis. Alternative considered: an `auto` mark on stored tags, rejected because every public reader would have to filter it.
- **Candidates are lines changed in this editor session.** A set of line `uid`s (they survive renumbering) collects lines whose text, speaker or round changed, including pasted and generated ones. A pair is drafted when at least one of its lines is in the set. Reviewing empties the set for the lines shown, so a left-out draft does not return until its line changes. Closing the review keeps the drafts.
- **Matching: line endings, same speaker and round, up to 2 shown lines apart, 3 or more syllables.** Two lines apart catches A-B-A-B. The constants are named in one place in `lib/find-multis.ts`. Each line gets one draft, its longest match. Identical wording is a repeat, not a rhyme.
- **Colours come from `colorMulti`,** run top to bottom over the saved multis plus the ticked drafts, and again after a draft changes. Saved multis are never replaced: a draft that would overlap one is dropped.
- **Approving is one undoable edit followed by a normal save** through the existing save queue, so the version check and error messages stay as they are. If that save fails, the multis stay in the editor as unsaved edits.
- **Knowledge base in the database, not in code.** Admins add words without a deploy. An entry is matched on whole words, ignoring case and punctuation, longest first; the rest of the text falls back to `splitIntoSyllables` and `guessSound`. One function in `multis.ts` does this for both the drafts and the form. The editor loads all entries, in pages because the API returns at most 1000 rows. When loading fails, guesses use spelling alone and the editor says so.
- **No general English rules such as a silent E.** They would break Tagalog words like "kape" and "bale". Words are fixed one at a time.
- **Remember is off by default.** Some sounds are bent for one rhyme: "niya" was once tagged A-A. One entry is saved per corrected word, or for the joined words when a syllable runs across them.
- **Admins may delete entries.** Other content needs a superadmin, but an entry is a small correction that nothing points to, and a wrong one harms every later draft.
- **Multis are fitted to the text when saving.** Before the input is checked, a tag whose line text changed is placed again with `resolveSyllableSpans`, keeping its colours and sounds; if its syllables are gone, it is removed. Doing this while typing would drop a multi in the middle of a word. The check in `normalizeRhymeTags` stays as a guard.

## Risks / Trade-offs

- [Chance rhymes among the drafts] → nothing is saved without approval; the thresholds are measured again before the screens are built.
- [Approving everything without looking] → the button names the number of multis, and each row shows its colours, sounds and the line it rhymes with.
- [An automatic save while a tagged word is half typed removes its multi] → the line counts as changed, so it is drafted again, and undo brings the old one back.
- [Drafts are lost when the editor closes] → Find multis makes them again.
- [A wrong entry spoils later drafts] → entries can be edited or deleted, and saved multis never change with them.

## Migration Plan

1. Apply the migration to the hosted project: a new table and its first entries, nothing existing is touched.
2. Deploy the admin console. An older console ignores the table.
3. Rollback: deploy the earlier console. The table can stay, and approved multis are ordinary tags.
