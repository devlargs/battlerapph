# Spec Delta

## ADDED Requirements

### Requirement: Automated access rules in the terms
The terms SHALL have a section on automated access and reuse. It SHALL say that search engines and link previews may read the pages and that quoting with a link is welcome; that copying the archive in bulk, collecting it with scripts, calling the site's data services from outside the site and the app, and using it to build a data set or train a model need written permission; that the site may slow down or block access that breaks these rules; and where to ask.

#### Scenario: Reading the automated access rules
- **WHEN** a developer reads `/terms`
- **THEN** a section on automated access says bulk copying and data set building need written permission and gives the address to ask at

#### Scenario: Date follows the change
- **WHEN** the section is added
- **THEN** the terms page shows the new "Last updated" date and the sitemap gives the same date for `/terms`

### Requirement: Visit cookie in the privacy policy
The privacy policy SHALL state that the site sets one visit cookie, used only to limit automated access and holding nothing about the person, and that requests the site refuses are recorded with their network address and browser name. It SHALL still state that the site runs no advertising cookies.

#### Scenario: Reading about the cookie
- **WHEN** a visitor reads `/privacy`
- **THEN** it names the visit cookie, says what it is for, and says the site runs no advertising cookies

#### Scenario: Date follows the change
- **WHEN** the statement is added
- **THEN** the privacy page shows the new "Last updated" date and the sitemap gives the same date for `/privacy`

## MODIFIED Requirements

### Requirement: Terms page
`/terms` SHALL show the terms and conditions as its own page inside the site's header and footer.

#### Scenario: Opening the terms
- **WHEN** someone opens `https://battlerapph.com/terms`
- **THEN** the terms page is shown with status 200
