## MODIFIED Requirements

### Requirement: Battle format labels
The battle formats SHALL be `ONE_VS_ONE`, `ONE_VS_ONE_VS_ONE`, `TWO_VS_TWO`, `THREE_VS_THREE`, `FIVE_VS_FIVE` and `ROYAL_RUMBLE`, in that order. Short labels SHALL be 1v1, 1v1v1, 2v2, 3v3, 5v5 and Royal Rumble. Long labels SHALL be 1 on 1, 1 on 1 on 1 (3-way), 2 on 2, 3 on 3, 5 on 5 and Royal Rumble.

#### Scenario: Short label
- **WHEN** the short label of `THREE_VS_THREE` is requested
- **THEN** the result is `3v3`

#### Scenario: Three-way label
- **WHEN** the short label of `ONE_VS_ONE_VS_ONE` is requested
- **THEN** the result is `1v1v1`

#### Scenario: Missing format
- **WHEN** the short label of an empty format is requested
- **THEN** the result is `1v1`

#### Scenario: Unknown format
- **WHEN** the short label of `TAG_TEAM` is requested
- **THEN** the result is `TAG TEAM`
