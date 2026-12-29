# Design

## Context

`ArchiveGuide.tsx` is static text rendered on the server, between the venues and the search prompt. The site's look is fixed: Barlow Condensed headings, square corners, 3px section rules, one accent, and `mc-1` / `mc-2` for the two sides of a battle.

## Decisions

- **The definition acts out what it says.** "Two emcees take turns" is drawn as two turns, the second offset to the right, each with the side bar the featured battle uses for its emcees. The vote follows with a neutral bar. Alternative: an example transcript. Rejected, because it needs real lyrics (data) or invented ones.
- **Unequal columns, 7 to 5.** Lyrics are why people come, so that topic gets the wider column and the larger heading. Six equal blocks are what made it generic.
- **Links as ruled rows**, at least 48px tall, with an arrow, like the rows of the lists above. The link text stays descriptive for search.
- **One highlighted word.** "highlighted" in the lyrics topic wears the site's own highlight style, showing the feature in place.
- **No cards, icons per topic, numbers, pictures or entrance motion.** No new tokens or stylesheet rules.

## Risks

- Large text adds height on phones. The turns step down one size there and lose their offset.
