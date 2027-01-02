# Design

## Context

`whisper-cli` 1.9.6 runs with `-mc 0`, so that its own earlier text cannot make a line repeat until the video ends. In whisper.cpp that flag is also the budget for the prompt: with 0, `--prompt` is ignored without a warning (`whisper_full_with_state`, `n_max_text_ctx > 0`). See proposal.md for the motivation.

## Goals / Non-Goals

**Goals:** names in the prompt with no rolling context; every change judged by a score; the scored code is the code that ships.

**Non-Goals:** a perfect transcript; scoring who speaks or line breaks.

## Decisions

**Prompt that always fills its budget.** whisper.cpp puts the carried prompt first and fills what is left of `-mc` with earlier text. A prompt longer than `-mc` is cut to its last `-mc - 1` tokens, which leaves nothing for earlier text. So: `--carry-initial-prompt`, `-mc 100`, and a prompt of over 100 words (a word is at least one token) with the names last, where they survive the cut. Counting tokens exactly was rejected: whisper-cli offers no count, and a wrong one would silently let earlier text back in.

**Only the battle's emcees.** The prompt holds 223 tokens at most and there are 596 emcees. A name in the prompt can also be "heard" where nobody said it, so unrelated names do harm.

**Correct by sound, not by edit distance.** Names and words are reduced to a key (x = ks, c = k, ph = f, spaces ignored) and replaced only when the keys are equal. Near matches were rejected: Tagalog has too many short words one letter away from a name. Multi-word matches need a capital letter after the first word, because Whisper writes names with one.

**Scoring.** References: Loonie vs Mhot (rounds and judging; decides) and Poison13 vs Keelan (rounds only, its judging is not corrected). Only lines in a numbered round count; intro and outro are still raw. The whole video is transcribed, as in the app, and lines are taken by time. Case, punctuation and accents are ignored. The script imports the argument builder and the line code of the app.

**Ship rule.** The prompt stays only if Loonie vs Mhot gets fewer word errors or more correct names, without more repeated lines or invented names, and Poison13 vs Keelan does not get worse. Otherwise it is removed here and from the spec.

## Risks / Trade-offs

- [The references began as Whisper drafts and may favour the present setup] → it makes the test stricter, not looser.
- [Two battles are few] → rerun when more are complete; battles are an argument of the script.
- [The prompt is hallucinated into silence] → names that are in the transcript but not in the reference are counted.
