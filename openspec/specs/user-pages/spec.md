# user-pages Specification

## Purpose

Defines the public page of a user, the feedback it may show, and the "Last updated by" credit on content pages that links to it.

## Requirements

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

### Requirement: Private user page
The page of a user who does not share their feedback SHALL say so and SHALL NOT reveal any item or how many there are. When the visitor is that user, it SHALL link to the settings where they can turn sharing on. Turning sharing off SHALL take effect the next time the page is loaded.

#### Scenario: Visitor opens a private page
- **WHEN** a visitor opens the page of a user who does not share their feedback
- **THEN** it says the user keeps their feedback private and shows no items or counts

#### Scenario: Sharing turned off
- **WHEN** a user turns sharing off and a visitor then opens their page
- **THEN** no feedback is shown

### Requirement: Shared feedback leaks nothing private
A user page SHALL NOT reveal the user's email, role or IP address, a suggested picture or its address, or a correction of a lyric line that is hidden or no longer in the battle.

#### Scenario: Correction of a hidden line
- **WHEN** an admin hides a line that a sharing user had corrected
- **THEN** that correction is not on the user's page

#### Scenario: Avatar suggestion
- **WHEN** a sharing user suggested a picture for an emcee
- **THEN** their page says they suggested a picture, without the picture or its address

### Requirement: User pages stay out of search
User pages SHALL have their own title, description, canonical address and heading, SHALL be marked `noindex, follow`, SHALL NOT be in the sitemap and SHALL NOT be cached.

#### Scenario: Crawler opens a user page
- **WHEN** a crawler fetches `/user/fan123`
- **THEN** the page carries `noindex, follow` and the response's `cache-control` is `no-store`

### Requirement: Last updated by
Battle, emcee, event, venue, league and tournament pages SHALL end with "Last updated by: <username>", linking to that user's page. When nobody can be credited, the page SHALL show nothing in its place. The credit SHALL be read when the visitor reaches it, not stored with the cached page.

#### Scenario: Only superadmins
- **WHEN** only a superadmin has edited a page
- **THEN** the page shows no "Last updated by"

### Requirement: Who a page credits
The credited user SHALL be the most recent of the record's last editor and the authors of approved feedback about it; lyric corrections count for their battle. Superadmins SHALL be skipped. A feedback author SHALL be credited only while they share their feedback.

#### Scenario: Admin edited the page
- **WHEN** an admin was the last to save an emcee and no shared feedback about it was approved later
- **THEN** the emcee's page ends with "Last updated by: " and the admin's username, linking to `/user/<username>`

#### Scenario: Superadmin approved a fan's correction
- **WHEN** a superadmin approves a lyric correction from a fan who shares their feedback
- **THEN** the battle's page credits the fan

#### Scenario: Fan keeps feedback private
- **WHEN** the only approved feedback on a page is from a fan who does not share it and a superadmin saved the page last
- **THEN** the page shows no "Last updated by"
