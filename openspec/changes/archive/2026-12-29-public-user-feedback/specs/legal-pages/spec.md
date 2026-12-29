# legal-pages Delta

## MODIFIED Requirements

### Requirement: Privacy policy page
`/privacy` SHALL show the privacy policy as its own page inside the site's header and footer. It SHALL state what accounts store and why, that feedback is public only when its author turns that on, that the site sells no tracking profiles and runs no advertising cookies, that a social profile opened on the website is loaded from its network, that the mobile app collects no analytics, and how to ask for an account to be removed.

#### Scenario: Opening the policy
- **WHEN** someone opens `https://battlerapph.com/privacy`
- **THEN** the privacy policy page is shown with status 200

### Requirement: Last-updated date
Both legal pages SHALL show "Last updated" with the date their text last changed, and their sitemap entries SHALL carry the same date.

#### Scenario: Reading the date
- **WHEN** a visitor opens `/privacy`
- **THEN** it shows "Last updated Dec 29, 2026", the date the sitemap gives for `/privacy`
