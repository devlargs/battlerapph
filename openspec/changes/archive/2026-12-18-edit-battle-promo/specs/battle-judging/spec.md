## ADDED Requirements

### Requirement: Making a battle promo clears its judging
When a battle that is not promo is saved as promo, its stored judging SHALL be removed in the same save, so a promo battle never keeps judging.

#### Scenario: Judged battle made promo
- **WHEN** an admin switches promo on for a battle that has judging and saves
- **THEN** the battle has no judging, and the site shows no judges for it

#### Scenario: Promo switched back off
- **WHEN** an admin later switches that battle's promo off
- **THEN** it still has no judging until judging is entered again
