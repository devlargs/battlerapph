# Design

## Context

`TournamentDetail` draws the champion as a `Fact` cell with `ChampionPictures size="sm"`. The bracket and the champions table already link champions to `/emcees/<slug or id>`.

## Decisions

- **A plate per champion, linked as a whole.** The target is large on phones, and a 2 on 2 team never needs a link that goes to two people. The arrow and frame show it is clickable without hovering.
- **The picture is decorative inside the link**, since the name is right beside it; otherwise a screen reader reads the name twice.
- **Undecided or hidden champions stay in the facts line** as "—" or "Hidden". A large plate holding no name would draw attention to nothing.
- **Existing tokens only**: accent for the trophy and hover fill, as other controls on the site do. Colours, type and spacing are not changed.
- **The plate carries `result-line`** until the visitor reveals results, so a server-rendered page does not flash the champion to someone who hides results.

## Risks

- Revealing results adds the plate above the bracket and moves the page down slightly; browsers with scroll anchoring keep the visitor's place.
