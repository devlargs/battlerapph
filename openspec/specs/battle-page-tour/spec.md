# battle-page-tour Specification

## Purpose

Defines the guided tour that shows visitors what they can do on a battle page, when it opens and how it is dismissed.

## Requirements

### Requirement: Tour steps
The battle page SHALL offer a guided tour that dims the page and highlights one part at a time, in this order: the "Watch mode" button, "Tale of the tape", "The decision" and "Reviews". Each step SHALL bring its part into view, say what the visitor can do there, show its position (such as "1 of 4") and offer "Next", or "Done" on the last step. A part the battle does not have SHALL be left out.

#### Scenario: Going through the tour
- **WHEN** a visitor presses "Next" on the "Watch mode" step of a one-on-one battle
- **THEN** the page scrolls to "Tale of the tape", which is highlighted, and the step reads "2 of 4"

#### Scenario: Battle without lyrics
- **WHEN** the tour opens on a battle that has no "Watch mode" button
- **THEN** it starts at "Tale of the tape" and counts three steps

#### Scenario: Team battle decision
- **WHEN** the tour reaches "The decision" on a battle that has no community vote
- **THEN** the step describes the judges' votes and does not mention voting

### Requirement: Opening the tour
The tour SHALL open by itself shortly after a battle page is ready, unless it was dismissed. It SHALL NOT open when the address points to a part of the page, when another dialog is open, or when the browser cannot remember that it was dismissed. It SHALL NOT be part of the page as first served.

#### Scenario: First visit
- **WHEN** a visitor opens a battle page for the first time
- **THEN** the tour opens at its first step

#### Scenario: Shared line link
- **WHEN** a visitor opens a link ending in a line anchor
- **THEN** the tour does not open and the line stays in view

### Requirement: Dismissing the tour
Every step but the last SHALL offer "Skip" and "Do not show this again". "Skip" or the Escape key SHALL close the tour for the rest of the visit. "Do not show this again" or "Done" SHALL close it for good in that browser.

#### Scenario: Skipping
- **WHEN** a visitor presses "Skip" and opens another battle in the same tab
- **THEN** the tour does not open; it may open again in a later visit

#### Scenario: Never again
- **WHEN** a visitor presses "Do not show this again" and comes back another day in the same browser
- **THEN** the tour does not open

### Requirement: Tour accessibility
While the tour is open, keyboard focus SHALL stay in it and the page behind SHALL not react to clicks. Each new step SHALL be announced to screen readers. With reduced motion requested, the page SHALL jump to each part instead of scrolling smoothly. The step's text and buttons SHALL stay on screen at every width from 320 px.

#### Scenario: Part taller than a phone screen
- **WHEN** the tour highlights "Tale of the tape" on a phone, where it is taller than the screen
- **THEN** the top of the part is in view and the step's text and buttons are fully visible
