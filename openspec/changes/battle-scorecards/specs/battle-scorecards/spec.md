## ADDED Requirements

### Requirement: Private round-by-round card
A signed-in user SHALL be able to keep one scorecard per battle holding, for each round, an optional winner and an optional note of at most 280 characters, for at most 20 rounds. Only the card's owner SHALL be able to read, change or delete it.

#### Scenario: Another user's card
- **WHEN** a signed-in user reads scorecards for a battle someone else has scored
- **THEN** no other user's card is returned

#### Scenario: Note too long
- **WHEN** a user saves a round note of 281 characters
- **THEN** the save is refused

#### Scenario: Signed-out save
- **WHEN** a caller without a session tries to store a card
- **THEN** the save is refused

### Requirement: Cards leave with the account or battle
Deleting an account or a battle SHALL delete the cards attached to it.

#### Scenario: Deleted battle
- **WHEN** an admin deletes a battle that users have scored
- **THEN** those cards are gone
