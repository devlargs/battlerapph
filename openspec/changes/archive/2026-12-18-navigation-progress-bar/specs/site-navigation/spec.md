## ADDED Requirements

### Requirement: Navigation progress bar
While the site is loading the next page after a visitor follows a link or changes the address in the app, a thin bar in the site's accent colour SHALL run along the top of the window and SHALL complete and disappear once the page is ready. A navigation that finishes within a short delay SHALL show no bar.

#### Scenario: Slow page load
- **WHEN** a visitor opens a battle from the battles list and its data takes a second to load
- **THEN** a progress bar shows at the top of the window until the battle page appears, then completes and hides

#### Scenario: Instant navigation
- **WHEN** a visitor opens a page whose data was already preloaded
- **THEN** no progress bar appears

#### Scenario: First visit
- **WHEN** a visitor opens the site directly from a link
- **THEN** no progress bar appears for the page the server already rendered
