## MODIFIED Requirements

### Requirement: Privacy policy page
`/privacy` SHALL show the privacy policy as its own page inside the site's header and footer. It SHALL state what accounts store and why, including an uploaded profile picture, who can see feedback and how to change that, that annotations are listed on their author's page, that likes and dislikes are counted without naming who gave them, that the site sells no tracking profiles and runs no advertising cookies, that a social profile opened on the website is loaded from its network, that the mobile app collects no analytics, and how to delete an account on the website or ask for it to be removed.

#### Scenario: Opening the policy
- **WHEN** someone opens `https://battlerapph.com/privacy`
- **THEN** the privacy policy page is shown with status 200

#### Scenario: Reading who can see feedback
- **WHEN** someone reads the policy's section on accounts
- **THEN** it says feedback is public unless its author turns that off, and that accounts from before this default stay private until their user turns it on

#### Scenario: Reading how to leave
- **WHEN** someone reads the policy's section on removing an account
- **THEN** it says where in the account settings to do it, and gives an address for people who cannot sign in
