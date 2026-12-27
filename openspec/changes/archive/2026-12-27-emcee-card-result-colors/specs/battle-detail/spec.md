## ADDED Requirements

### Requirement: Result colour on the emcee cards
When a battle has a recorded winner, the winning side's emcee card SHALL have a blue top border and every other side's card a red one, wherever the card is placed. When no card shows a result, or while results are hidden, every card SHALL have the same neutral top border, and the colour SHALL NOT be visible while the page loads for a visitor with Hide results on.

#### Scenario: Winner listed second
- **WHEN** a visitor opens a battle whose second emcee won
- **THEN** the second card has the blue top border and the first card the red one

#### Scenario: No winner recorded
- **WHEN** a visitor opens a battle with no recorded winner
- **THEN** every emcee card has the same neutral top border

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on opens a decided battle
- **THEN** every emcee card has the neutral top border until they reveal the results, then blue for the winner and red for the others
