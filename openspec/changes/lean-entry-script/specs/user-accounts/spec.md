## ADDED Requirements

### Requirement: Sign-in state is shared between tabs
Signing in or out in one tab SHALL update the header of the site's other open tabs in the same browser without a reload, including tabs opened while signed out.

#### Scenario: Signing in from a second tab
- **WHEN** two tabs are open signed out and the visitor signs in on one
- **THEN** the other tab's header shows their name

#### Scenario: Signing out from a second tab
- **WHEN** two tabs are open signed in and the visitor signs out on one
- **THEN** the other tab's header shows Sign in
