## ADDED Requirements

### Requirement: Parts share the main battle's promo setting
A part SHALL have the same promo setting as its main battle. Changing a main battle's promo SHALL change its parts' promo in the same save, and linking a battle as a part SHALL give it its main battle's promo setting.

#### Scenario: Main battle made promo
- **WHEN** an admin switches promo on for a main battle that has a part 2
- **THEN** part 2 is promo too

#### Scenario: Linking a part
- **WHEN** an admin links a non-promo battle as part 2 of a promo main battle
- **THEN** the part is saved as promo
