## ADDED Requirements

### Requirement: Website contact form
The website SHALL offer a contact form with first name, last name, email and message that anyone, signed in or not, can send. It SHALL check the same limits as the service before sending (names up to 100 characters, a valid email up to 320, a message up to 5000, none empty), send it as a contact message, and show a confirmation once stored. The message then appears in the admin contact inbox.

#### Scenario: Sending a message
- **WHEN** a signed-out visitor fills in every field and sends the form
- **THEN** the message is stored as an active contact message and the form shows that it was sent

#### Scenario: Missing field
- **WHEN** a visitor sends the form with an empty message
- **THEN** nothing is sent and the form says what is missing

#### Scenario: Bad email
- **WHEN** a visitor enters an email without a domain
- **THEN** nothing is sent and the form says the email is not valid

#### Scenario: Over the limit
- **WHEN** the service answers 429
- **THEN** the form shows "Too many messages. Please try again later." and keeps what was typed
