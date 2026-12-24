## ADDED Requirements

### Requirement: Unknown console addresses
Opening an address under `/admin` that matches no console page SHALL, for a signed-in admin, show a "Page not found" screen inside the console (sidebar and header kept) that names the address and offers "Go back" and a link to the Emcees page. Signed-out visitors SHALL still be sent to the sign-in page.

#### Scenario: Admin follows a broken console link
- **WHEN** a signed-in admin opens `/admin/does-not-exist`
- **THEN** the console shows "Page not found" with `/admin/does-not-exist`, a "Go back" button and an "Open Emcees" link, and the sidebar is still there

#### Scenario: Signed-out visitor opens an unknown console address
- **WHEN** a signed-out person opens `/admin/does-not-exist`
- **THEN** they are sent to the sign-in page

### Requirement: Unknown addresses outside the console
Opening an address outside `/admin` that is not the sign-in page SHALL show a standalone "Page not found" screen naming the address, with a link into the console. React Router's developer error screen SHALL never be shown.

#### Scenario: Typo in the address
- **WHEN** anyone opens `/emcess`
- **THEN** they see "Page not found" with `/emcess` and an "Open the console" link, not "Unexpected Application Error"

### Requirement: Pages that crash
When a console page throws while loading or rendering, the console SHALL show a "This page hit an error" screen with the error's message, a "Reload page" button and a link back to the console, instead of a blank page or a developer screen.

#### Scenario: A page throws
- **WHEN** a console page throws "Cannot read properties of undefined"
- **THEN** the admin sees "This page hit an error", the message, "Reload page" and "Back to the console"
