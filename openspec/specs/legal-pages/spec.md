# legal-pages Specification

## Purpose
Defines the website's standalone privacy policy and terms pages, which visitors, the mobile app and the app store listings link to.

## Requirements

### Requirement: Privacy policy page
`/privacy` SHALL show the privacy policy as its own page inside the site's header and footer. It SHALL state what accounts store and why, that the site sells no tracking profiles and runs no advertising cookies, that the mobile app collects no analytics, and how to ask for an account to be removed.

#### Scenario: Opening the policy
- **WHEN** someone opens `https://battlerapph.com/privacy`
- **THEN** the privacy policy page is shown with status 200

### Requirement: Terms page
`/terms` SHALL show the terms and conditions as its own page inside the site's header and footer, with the same content the footer dialog showed.

#### Scenario: Opening the terms
- **WHEN** someone opens `https://battlerapph.com/terms`
- **THEN** the terms page is shown with status 200

### Requirement: Indexable and in the sitemap
Both pages SHALL have their own titles, be indexable where the site is indexable, and be listed in the sitemap's static pages.

#### Scenario: Sitemap
- **WHEN** the static pages sitemap is fetched
- **THEN** it lists `/privacy` and `/terms`
