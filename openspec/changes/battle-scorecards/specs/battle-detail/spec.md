## ADDED Requirements

### Requirement: Your scorecard
The battle page SHALL offer a scorecard with one row per round of the battle (rounds 1 to 3 when the battle lists none), each with a button per corner to pick the round's winner and a note field. Below it the page SHALL show the verdict: "<name> takes it <a>–<b> on your card", or "Even on your card" on a tie, or "Score the rounds to see your verdict" when nothing is picked. For a signed-in visitor the card SHALL be saved to their account as they edit it and shown again on later visits on any device, with a "Clear card" control. For a signed-out visitor the card SHALL be kept in the browser with a prompt to sign in to keep it, and on sign-in it SHALL move to the account unless the account already has a card for that battle.

#### Scenario: Card survives reload
- **WHEN** a signed-in visitor picks round winners and reloads the page
- **THEN** the same picks and notes are shown

#### Scenario: Tie
- **WHEN** each corner has won one round on the card
- **THEN** the verdict reads "Even on your card"

#### Scenario: Signing in keeps the card
- **WHEN** a signed-out visitor fills in a card for a battle they never scored, then signs in
- **THEN** the card is shown and saved to their account
