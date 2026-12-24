# Spec Delta

## MODIFIED Requirements

### Requirement: Theme toggle
Visitors SHALL be able to switch between light and dark themes. The choice SHALL be remembered on the device and applied before the page is drawn. With no saved choice the site SHALL open in dark, whatever the device preference is. A visitor who saved the System choice SHALL get the device preference, falling back to dark.

#### Scenario: Returning visitor
- **WHEN** a visitor who chose light reloads the site
- **THEN** the site opens in light theme without flashing dark first

#### Scenario: First visit on a light device
- **WHEN** a visitor with no saved theme choice opens the site on a device set to light
- **THEN** the site opens in dark theme

#### Scenario: Saved System choice
- **WHEN** a visitor who chose System reloads the site on a device set to light
- **THEN** the site opens in light theme without flashing dark first
