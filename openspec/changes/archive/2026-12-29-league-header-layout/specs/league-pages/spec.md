## ADDED Requirements

### Requirement: League header layout
The league page header SHALL show the league's logo and name together, followed by its description, official links and "Suggest a correction". From 768px wide, the founders SHALL stand beside them instead of in a row of their own; on narrower screens they SHALL follow them. The counts SHALL come after both. No width from 320px up SHALL scroll sideways.

#### Scenario: Wide screen
- **WHEN** a visitor opens the page of a league with a founder on a screen 1280px wide
- **THEN** the founder's portrait, name and links stand to the right of the league's name and description, above the counts

#### Scenario: Phone
- **WHEN** a visitor opens the same page on a screen 375px wide
- **THEN** the founder follows the league's description and links, and the page does not scroll sideways

#### Scenario: League without founders
- **WHEN** a league has no founders
- **THEN** its name and description use the full width of the header, with no empty founder column
