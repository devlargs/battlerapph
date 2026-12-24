## MODIFIED Requirements

### Requirement: Entry script stays under budget
The scripts every page loads first SHALL total at most 150,000 bytes gzipped, and the checks on `staging` SHALL fail when a production build is over that limit. The Supabase client, the sign-in and sign-up dialogs with their form validation, the contact form, the search results panel, the toast messages and the code that builds page titles, descriptions and structured data SHALL load only when first needed.

#### Scenario: Production build size
- **WHEN** the website is built for production
- **THEN** the entry script is at most 150,000 bytes gzipped

#### Scenario: Build over the limit
- **WHEN** a change pushed to `staging` makes the entry script larger than 150,000 bytes gzipped
- **THEN** the staging checks fail and report the size and the limit

#### Scenario: Sign-in loads on demand
- **WHEN** a visitor presses Sign in for the first time
- **THEN** the sign-in dialog's code is downloaded then and the dialog opens

#### Scenario: First message
- **WHEN** the site shows its first toast message of a visit
- **THEN** the toast code is downloaded then and the message appears

## ADDED Requirements

### Requirement: Signed-out visits do not load the database client
Opening a page SHALL request the Supabase client only when the browser holds a stored session, the address carries a sign-in return code, or the page itself needs data that did not arrive with it.

#### Scenario: Signed-out visitor on a text page
- **WHEN** a visitor with no stored session opens `/privacy`
- **THEN** the Supabase client is not requested

#### Scenario: Signed-in visitor
- **WHEN** a visitor with a stored session opens `/privacy`
- **THEN** the Supabase client loads and the header shows their name
