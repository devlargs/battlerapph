## ADDED Requirements

### Requirement: Reviews
The battle page SHALL have a Reviews section showing the number of reviews, the average rating and the reviews newest first, 20 at a time with "Show more". A signed-in visitor without a review SHALL see a form with a 1–5 star rating and a text field; once they have a review it SHALL be marked as theirs with Edit and Delete. Admins SHALL see Delete on every review. A signed-out visitor SHALL see a "Sign in to review" button that opens the sign-in dialog. The section SHALL NOT ask for a name or say reviews are kept on the device.

#### Scenario: Review survives reload
- **WHEN** a signed-in visitor posts a review and reloads the page
- **THEN** the review is listed under their username and the count includes it

#### Scenario: Signed-out visitor
- **WHEN** a signed-out visitor opens a battle page
- **THEN** they see the reviews and a "Sign in to review" button instead of the form

#### Scenario: No reviews
- **WHEN** a battle has no reviews
- **THEN** the section shows 0 and invites the visitor to write the first one
