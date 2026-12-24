# Spec Delta

## ADDED Requirements

### Requirement: Contact page
The contact form SHALL have its own page at `/contact`, which also explains how to correct a transcript line and shows no email address. Its response SHALL be cacheable for 15 minutes.

#### Scenario: Linking to contact
- **WHEN** someone opens `https://battlerapph.com/contact`
- **THEN** the page is shown with status 200 and the contact form on it

### Requirement: No contact details in the address
The contact form SHALL NOT accept input or be sendable before the page is ready to send it as a contact message, so what a visitor types never ends up in a page address.

#### Scenario: Slow connection
- **WHEN** a visitor opens `/contact` and the page's script has not loaded yet
- **THEN** the fields and the send button are disabled
