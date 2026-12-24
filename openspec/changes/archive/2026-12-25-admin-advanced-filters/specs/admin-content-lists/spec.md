# Spec Delta

## ADDED Requirements

### Requirement: Advanced filters panel
A list page with on/off filters or orderings beyond All/Complete/Incomplete SHALL offer them in one "Advanced filters" panel, opened from a button in the page header, and SHALL NOT show them as separate controls in the header. Every toggle in the panel SHALL be the same kind of switch with a label and a short description. The button SHALL show the number of toggles that are on, and SHALL show no number when none is on. Turning a toggle on or off SHALL apply at once and return the list to page 1. A list page with no such toggles SHALL NOT show the button.

#### Scenario: Battles page
- **WHEN** an admin opens the Battles page
- **THEN** "No winner yet" is not in the header row, and clicking "Advanced filters" shows it as a switch

#### Scenario: Count of active toggles
- **WHEN** an admin turns on "Most battles" and "No picture" on the Emcees page and closes the panel
- **THEN** the button reads "Advanced filters" with the number 2

#### Scenario: Clearing filters
- **WHEN** an admin clicks "Clear Filters" with toggles on
- **THEN** every toggle turns off and the button shows no number

#### Scenario: Page without toggles
- **WHEN** an admin opens the Leagues page
- **THEN** no "Advanced filters" button is shown
