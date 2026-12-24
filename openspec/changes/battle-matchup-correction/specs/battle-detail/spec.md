## ADDED Requirements

### Requirement: Suggesting a matchup correction

The battle page's emcee section (both "Tale of the tape" and "Emcees") SHALL offer "Suggest a correction", a form that shows the battle's current lineup and takes a free-text description of what is wrong with it. Sending SHALL need a signed-in account and a passing reCAPTCHA check, and SHALL store a pending battle feedback item with the field `matchup`. Signed-out visitors SHALL be able to open the form and write; the send button SHALL open sign-in and keep the draft. A suggestion that is empty or longer than 1,000 characters SHALL NOT be sent.

#### Scenario: Reporting a wrong emcee

- **WHEN** a signed-in fan opens "Suggest a correction", writes "Loonie was not in this battle, it was Ron Henley" and sends it
- **THEN** a pending battle feedback item with field `matchup` is stored and the form says it was sent for review, with a link to the settings page

#### Scenario: Signed out

- **WHEN** a signed-out visitor writes a correction and presses the send button
- **THEN** sign-in opens and the text is still there afterwards

#### Scenario: Too long

- **WHEN** the description is longer than 1,000 characters
- **THEN** the form says so and nothing is sent
