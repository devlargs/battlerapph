# user-accounts Delta

## MODIFIED Requirements

### Requirement: Feedback privacy setting
For a signed-in user, `/account/settings` SHALL show a "Privacy" section with a "Show my feedback publicly" switch and a link to their own user page. The switch SHALL be on for a new account until its user turns it off, and SHALL be saved to the account. Accounts created before sharing became the default SHALL keep the setting they had. If saving fails, the switch SHALL go back and the user SHALL be told. Signed-out visitors SHALL NOT see the section.

#### Scenario: New account
- **WHEN** a user who just signed up opens their settings
- **THEN** the switch is on

#### Scenario: Existing account
- **WHEN** a user whose account is older than the new default, and who never touched the switch, opens their settings
- **THEN** the switch is off and their feedback stays private

#### Scenario: Turning it on
- **WHEN** the user turns the switch on
- **THEN** their feedback is shown on their user page, and the switch is on when they sign in on another device

#### Scenario: Turning it off
- **WHEN** the user turns the switch off
- **THEN** their user page shows no feedback the next time it is loaded

#### Scenario: Saving fails
- **WHEN** the user presses the switch and the change cannot be saved
- **THEN** the switch returns to its earlier position and the user sees an error message
