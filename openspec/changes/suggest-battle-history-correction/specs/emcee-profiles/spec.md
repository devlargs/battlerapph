## ADDED Requirements

### Requirement: Suggesting a battle history correction
The emcee profile's battle history SHALL offer "Suggest a correction", a form to pick what is wrong ("A missing battle", any battle of the emcee's history, or "Something else"), see what is listed now for it and describe the fix in up to 1000 characters. Battles SHALL be offered newest first and SHALL include every battle of the history whatever its league and format filters; each SHALL be named by its opponents (or the battle's name when its sides are not known), event and date. Sending SHALL need a signed-in account and a passing reCAPTCHA check, and SHALL store a pending emcee feedback item that starts with the picked choice. A signed-out visitor SHALL be able to write the correction; the send button SHALL open sign-in and keep the draft. The control SHALL be offered when the history is empty, and SHALL NOT be offered while the history is loading or could not be loaded.

#### Scenario: Wrong result
- **WHEN** a signed-in fan picks "vs Sinio · Ahon 4 · Nov 09, 2013", writes that the emcee won and sends it
- **THEN** a pending emcee feedback item starting with that battle is stored and the form says it was sent for review, with a link to the settings page

#### Scenario: Missing battle
- **WHEN** a fan opens the form on an emcee with 12 listed battles
- **THEN** "A missing battle" is picked and the form says 12 battles are listed

#### Scenario: Filtered history
- **WHEN** the battle history is filtered to one league and the fan opens the form
- **THEN** battles from every league can still be picked

#### Scenario: Signed out
- **WHEN** a signed-out visitor writes a correction and presses the send button
- **THEN** sign-in opens and the correction is still there afterwards

#### Scenario: Empty history
- **WHEN** the emcee has no battles logged
- **THEN** the form offers "A missing battle" and "Something else"
