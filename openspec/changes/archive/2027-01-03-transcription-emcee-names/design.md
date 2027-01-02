# Design

## Context

`whisper-cli` 1.9.6 runs with `-mc 0`, so that its own earlier text cannot make a line repeat until the video ends. In whisper.cpp that flag is also the budget for the prompt: with 0, `--prompt` is ignored without a warning (`whisper_full_with_state`, `n_max_text_ctx > 0`). See proposal.md for the motivation.

## Goals / Non-Goals

**Goals:** every change judged by a score; the scored code is the code that ships.

**Non-Goals:** a perfect transcript; scoring who speaks or line breaks.

## Decisions

**No names in the prompt (measured, rejected).** What was tried: whisper.cpp puts the carried prompt first and fills what is left of `-mc` with earlier text. A prompt longer than `-mc` is cut to its last `-mc - 1` tokens, which leaves nothing for earlier text. So: `--carry-initial-prompt`, `-mc 100`, and a prompt of over 100 words (a word is at least one token) with the names last, where they survive the cut. Counting tokens exactly was rejected: whisper-cli offers no count, and a wrong one would silently let earlier text back in.

**Only the battle's emcees.** With 596 emcees, many names are ordinary words or sound like one.

**Correct by sound, not by edit distance.** Names and words are reduced to a key (x = ks, c = k, ph = f, spaces ignored) and replaced only when the keys are equal. Near matches were rejected: Tagalog has too many short words one letter away from a name. Multi-word matches need a capital letter after the first word, because Whisper writes names with one.

**Scoring.** References: Loonie vs Mhot (rounds and judging; decides) and Poison13 vs Keelan (rounds only, its judging is not corrected). Only lines in a numbered round count; intro and outro are still raw. The whole video is transcribed, as in the app, and lines are taken by time. Case, punctuation and accents are ignored. The script lives in `apps/admin/dev`, where Vite can load the app's own line code.

**Ship rule.** The prompt stays only if Loonie vs Mhot gets fewer word errors or more correct names, without more repeated lines or invented names, and Poison13 vs Keelan does not get worse.

## Results (2027-01-03, large-v3, M5 Pro)

| Setup | Battle | Wrong words | Names right | Names extra | Repeats | Seconds |
| --- | --- | --- | --- | --- | --- | --- |
| Before | Loonie vs Mhot | 17.7% | 4 of 109 | 0 | 16 | 373 |
| | Poison13 vs Keelan | 23.3% | 0 of 3 | 0 | 3 | 239 |
| Names corrected (ships) | Loonie vs Mhot | 16.2% | 89 of 109 | 3 | 16 | 373 |
| | Poison13 vs Keelan | 23.2% | 2 of 3 | 1 | 3 | 239 |
| Prompt and names corrected | Loonie vs Mhot | 22.3% | 106 of 109 | 6 | 2 | 397 |
| | Poison13 vs Keelan | 23.8% | 2 of 3 | 13 | 1 | 273 |

Each corrected name in the scored parts has the same name in the reference within 6 seconds, so the extra ones of the second setup come from the word alignment. The prompt also left 28 seconds of round 3 without text and had more extra names, so it was removed. Only one wording of it was tried. Its fewer repeats are worth remembering if repeats become a problem.

## Risks / Trade-offs

- [The references began as Whisper drafts and may favour the present setup] → a new setup has to be clearly better; part of the prompt's loss may be this.
- [Two battles are few] → rerun when more are complete; battles are an argument of the script.
