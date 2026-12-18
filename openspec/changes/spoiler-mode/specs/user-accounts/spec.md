## MODIFIED Requirements

### Requirement: Account settings page
`/account/settings` SHALL let the visitor pick the site theme (System, Light or Dark), where System follows the device and falls back to dark. It SHALL also offer a "Hide results" switch. For a signed-in visitor the switch SHALL be saved to their account and apply on every device; for a signed-out visitor it SHALL be kept in the browser. When a visitor whose browser has the switch on signs in to an account that has it off, the account SHALL be turned on. Only the profile's owner SHALL be able to change their own setting.

#### Scenario: Choosing light
- **WHEN** the visitor chooses Light
- **THEN** the site switches to the light theme and keeps it on later visits

#### Scenario: Hide results follows the account
- **WHEN** a signed-in visitor turns on Hide results and later signs in on another browser
- **THEN** the switch is on there too

#### Scenario: Browser choice carried into the account
- **WHEN** a signed-out visitor turns on Hide results and then signs in to an account that has it off
- **THEN** the account has Hide results on
