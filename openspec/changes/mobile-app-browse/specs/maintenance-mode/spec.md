# Spec Delta

## MODIFIED Requirements

### Requirement: All pages redirect while in maintenance
While maintenance mode is on, every public page other than `/maintenance`, `/privacy`, `/terms` and the files under `/.well-known/` SHALL redirect to `/maintenance`.

#### Scenario: Visiting a battle during maintenance
- **WHEN** maintenance mode is on and a visitor opens `/battles`
- **THEN** they are redirected to `/maintenance`

#### Scenario: Privacy policy during maintenance
- **WHEN** maintenance mode is on and someone opens `/privacy`
- **THEN** the privacy policy is shown without a redirect

#### Scenario: App link file during maintenance
- **WHEN** maintenance mode is on and a client requests `/.well-known/assetlinks.json`
- **THEN** it receives the JSON file without a redirect
