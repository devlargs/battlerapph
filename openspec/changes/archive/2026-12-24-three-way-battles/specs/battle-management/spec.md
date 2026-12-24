## MODIFIED Requirements

### Requirement: Participant counts per format
A saved battle SHALL have exactly 2 emcees for 1v1, 3 for 1v1v1, 4 for 2v2, 6 for 3v3, 10 for 5v5 and 5 for Royal Rumble, with no emcee repeated; otherwise the save fails with `battle_emcee_count` or `battle_emcee_duplicate`.

#### Scenario: Too few emcees
- **WHEN** a 2v2 battle is saved with 3 emcees
- **THEN** the save fails with `battle_emcee_count`

#### Scenario: Three-way battle
- **WHEN** an admin creates a 1v1v1 battle with three emcees and one of them as the winner
- **THEN** the battle is saved with its three emcees and that winner

#### Scenario: Three-way battle with two emcees
- **WHEN** a 1v1v1 battle is saved with 2 emcees
- **THEN** the save fails with `battle_emcee_count`

### Requirement: Winners
A non-promo battle SHALL have 1 winner (1v1, 1v1v1, Royal Rumble), 2 (2v2), 3 (3v3) or 5 (5v5), each one of its emcees; a promo battle SHALL have none. Violations fail with `battle_winner_count`, `battle_winner_not_emcee` or `battle_promo_winners`.

#### Scenario: Promo with a winner
- **WHEN** a promo battle is saved with a winner
- **THEN** the save fails with `battle_promo_winners`

#### Scenario: Three-way battle with two winners
- **WHEN** a non-promo 1v1v1 battle is saved with 2 winners
- **THEN** the save fails with `battle_winner_count`
