# Spec Delta

## ADDED Requirements

### Requirement: reCAPTCHA badge
The website SHALL show Google's reCAPTCHA badge only while a form the visitor can send through reCAPTCHA is open. At any other time the badge SHALL be invisible and out of reach of the pointer and the keyboard, even when reCAPTCHA was loaded earlier in the visit.

#### Scenario: Leaving the contact page
- **WHEN** a visitor opens the contact page and then goes to the battles page without a full page load
- **THEN** the badge shows on the contact page and is hidden on the battles page

#### Scenario: Closing a correction form
- **WHEN** a signed-in user opens a "Suggest a correction" form and closes it
- **THEN** the badge shows while the form is open and is hidden after it closes

#### Scenario: Coming back to a form
- **WHEN** a visitor returns to the contact page after the badge was hidden
- **THEN** the badge shows again

#### Scenario: Sending after the editor closes
- **WHEN** a signed-in user sends a lyric correction, which closes the line editor
- **THEN** the badge is hidden and the correction is still sent with a reCAPTCHA token
