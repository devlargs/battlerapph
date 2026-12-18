## ADDED Requirements

### Requirement: Support the archive
The home page SHALL show a "Support the archive" panel with the 4 visible supporters with the latest date of support, each showing the name, the amount with its currency when recorded, and the message when present, followed by a "Support on Ko-fi" button that opens the archive's Ko-fi page in a new tab. When there are no visible supporters or they cannot be loaded, the panel SHALL show "Be the first to support the archive" and the button instead of the list.

#### Scenario: Recent supporters
- **WHEN** six supporters are visible
- **THEN** the panel lists the four with the latest dates of support, newest first

#### Scenario: Supporter without an amount
- **WHEN** a supporter was recorded without an amount
- **THEN** the panel shows their name and message with no amount

#### Scenario: Hidden supporter
- **WHEN** an admin hides a supporter
- **THEN** that supporter is not shown on the home page

#### Scenario: No supporters yet
- **WHEN** no supporter is visible
- **THEN** the panel says "Be the first to support the archive" and still shows the Ko-fi button

### Requirement: Ko-fi links point at the archive
Every "Support on Ko-fi" link on the website SHALL open the archive's own Ko-fi page, not the Ko-fi home page.

#### Scenario: Footer link
- **WHEN** a visitor clicks "Support on Ko-fi" in the footer
- **THEN** the archive's Ko-fi page opens in a new tab
