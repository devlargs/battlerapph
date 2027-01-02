## ADDED Requirements

### Requirement: Text page dates follow their text
The last-modified date of the about, contact, privacy and terms pages SHALL be the day their wording last changed. The automated tests SHALL fail when the wording of one of them changes without its recorded date and text being updated. A change of styling alone SHALL NOT ask for a new date.

#### Scenario: Wording changed
- **WHEN** a sentence on the about page changes and nothing else does
- **THEN** the tests fail and say which date to update

#### Scenario: Styling changed
- **WHEN** only the look of the about page changes
- **THEN** the tests pass and the date stays

### Requirement: Every page is listed or left out on purpose
Every page of the website SHALL be both in the sitemap and in the guide for AI assistants, as an address or as the address pattern of its kind, unless it is recorded as left out with a reason. The automated tests SHALL fail for a page that is neither.

#### Scenario: New page forgotten
- **WHEN** a public page is added without a sitemap entry or a mention in the guide
- **THEN** the tests fail and name the page

#### Scenario: Private page
- **WHEN** an account page is recorded as left out with a reason
- **THEN** the tests pass and the page stays out of both files

#### Scenario: Page removed
- **WHEN** a page is removed but its sitemap entry stays
- **THEN** the tests fail and name the address
