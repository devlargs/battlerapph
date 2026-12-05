# site-navigation Specification

## Purpose
Defines the public site's shared frame: header navigation, footer, light/dark theme, notifications and page-view tracking.

## Requirements

### Requirement: Header navigation
The header SHALL show the Battle Rap PH logo and links to Home, Emcees, Battles, Events and Locations, marking the link whose section matches the first part of the current path. On narrow screens the links SHALL move into a menu drawer that closes with Esc.

#### Scenario: Active section
- **WHEN** a visitor is on `/emcees/some-emcee`
- **THEN** the Emcees link is marked active

### Requirement: Footer
The footer SHALL link to Emcees, Battles, Events, Venues and Stats, and offer About, Submissions, Terms and Privacy buttons that open text dialogs closable with Esc or a backdrop click.

#### Scenario: Opening Submissions
- **WHEN** a visitor clicks Submissions in the footer
- **THEN** a dialog opens showing the submissions email address

### Requirement: Theme toggle
Visitors SHALL be able to switch between light and dark themes. The choice SHALL be remembered on the device and applied before the page is drawn; with no saved choice the site SHALL follow the device preference, falling back to dark.

#### Scenario: Returning visitor
- **WHEN** a visitor who chose light reloads the site
- **THEN** the site opens in light theme without flashing dark first

### Requirement: Scroll to top between sections
Moving to a page in a different section SHALL scroll the window to the top, except in watch mode.

#### Scenario: From battles to emcees
- **WHEN** a visitor scrolled down on `/battles` opens an emcee
- **THEN** the emcee page opens scrolled to the top

### Requirement: Notifications
Status messages SHALL appear as a toast in the bottom-right corner for 5 seconds, one at a time.

#### Scenario: Second message
- **WHEN** a second toast is shown while one is visible
- **THEN** it replaces the first

### Requirement: Page-view tracking
When an analytics id is configured, the site SHALL record a page view for every change of URL, including changes to search parameters; with no id configured nothing SHALL be tracked.

#### Scenario: Changing the page number
- **WHEN** analytics is configured and a visitor moves to page 2 of a list
- **THEN** a page view is recorded for the new URL
