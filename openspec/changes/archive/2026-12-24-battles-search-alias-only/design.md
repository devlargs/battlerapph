# Design

## Context

`public.web_search_battles` scores each battle: 3 for an exact-ish match (name, slug, YouTube id, hashtag, alias), 2 for a close spelling (`word_similarity >= 0.5` on name or alias), 1 for a verse hit (every query word starts a word in `battle_lyric_words`), -1 otherwise. Rows with score >= 0 are returned.

## Goals / Non-Goals

**Goals:** drop the score-1 verse tier so the list only shows battles whose own details match.

**Non-Goals:** removing `battle_lyric_words` / `lyric_words` or their triggers (cheap to keep, and a later feature may reuse them); changing site search or the line search page; changing the close-spelling tier.

## Decisions

- New forward-only migration that `create or replace`s `web_search_battles` with the same signature and result shape, without the `word_ids` and `verse_hits` CTEs. Keeping the signature means no client changes and no grant changes.
- Keep close spellings (score 2): they still match the alias or name, just misspelled, which is what the visitor asked for.

## Risks / Trade-offs

- [Visitors who used the list to find a lyric lose that] → site search still finds lines by their words.
