# Spec Delta

## MODIFIED Requirements

### Requirement: Account settings page
`/account/settings` SHALL let the visitor pick the site theme (System, Light or Dark), where System follows the device and falls back to dark. Each of the three SHALL be remembered on the device. With no saved choice, Dark SHALL be shown as selected.

#### Scenario: Choosing light
- **WHEN** the visitor chooses Light
- **THEN** the site switches to the light theme and keeps it on later visits

#### Scenario: Choosing System
- **WHEN** the visitor chooses System on a device set to light
- **THEN** the site switches to the light theme and keeps following the device on later visits

#### Scenario: Nothing chosen yet
- **WHEN** a visitor who never picked a theme opens `/account/settings`
- **THEN** Dark is shown as the selected theme
