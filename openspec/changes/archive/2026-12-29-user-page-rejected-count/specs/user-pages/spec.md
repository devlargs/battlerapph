## MODIFIED Requirements

### Requirement: Public user page
`/user/<username>` SHALL show, to anyone, the username and, when that user shares their feedback, the feedback they sent, newest first, 20 per page, with the total sent, the number approved and the number rejected. Each item SHALL show what it is about with a link to that page, the kind of correction, its text, the date and its status. Withdrawn items SHALL NOT be shown or counted. The username in the address SHALL match without regard to capitals. An unknown username SHALL answer 404.

#### Scenario: User who shares their feedback
- **WHEN** a signed-out visitor opens the page of a user who shares their feedback and sent 4 items, 2 of them approved and 1 rejected
- **THEN** the 4 items are listed with their statuses, and the page says 4 were sent, 2 approved and 1 rejected

#### Scenario: Nothing rejected
- **WHEN** a user who shares their feedback has no rejected items
- **THEN** their page says 0 were rejected

#### Scenario: Withdrawn item
- **WHEN** a user who shares their feedback withdrew one item
- **THEN** their page neither lists nor counts it

#### Scenario: Unknown username
- **WHEN** a visitor opens `/user/nobody-has-this`
- **THEN** the response is 404 with the not-found page

#### Scenario: More than one page
- **WHEN** a user shares 45 items
- **THEN** page 1 shows 20 items and `?page=3` shows the last 5
