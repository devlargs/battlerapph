# legal-pages Delta

## MODIFIED Requirements

### Requirement: Privacy policy page
`/privacy` SHALL show the privacy policy as its own page inside the site's header and footer. It SHALL state what accounts store and why, who can see feedback and how to change that, that the site sells no tracking profiles and runs no advertising cookies, that a social profile opened on the website is loaded from its network, that the mobile app collects no analytics, and how to ask for an account to be removed.

#### Scenario: Opening the policy
- **WHEN** someone opens `https://battlerapph.com/privacy`
- **THEN** the privacy policy page is shown with status 200

#### Scenario: Reading who can see feedback
- **WHEN** someone reads the policy's section on accounts
- **THEN** it says feedback is public unless its author turns that off, and that accounts from before this default stay private until their user turns it on
