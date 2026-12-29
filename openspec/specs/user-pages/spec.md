# user-pages Specification

## Purpose

Defines the public page of a user, the feedback it may show, and the "Last updated by" credit on content pages that links to it.

## Requirements

### Requirement: Public user page
`/user/<username>` SHALL show, to anyone, the username, the user's props, the annotations they wrote and, when that user shares their feedback, the feedback they sent, newest first, 20 per page, with the total sent, the number approved and the number rejected. Each feedback item SHALL show what it is about with a link to that page, the kind of correction, its text, the date, its status and its likes and dislikes. Withdrawn items SHALL NOT be shown or counted. The username in the address SHALL match without regard to capitals. An unknown username SHALL answer 404.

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

#### Scenario: Props follow a vote
- **WHEN** a visitor likes an item on a user's page
- **THEN** the props at the top of the page go up without a reload

### Requirement: Private user page
The page of a user who does not share their feedback SHALL say so and SHALL NOT reveal any feedback item, how many there are, or votes on them. It SHALL still show their annotations, which carry their name on battle pages, and their props from annotations. When the visitor is that user, it SHALL link to the settings where they can turn sharing on. Turning sharing off SHALL take effect the next time the page is loaded.

#### Scenario: Visitor opens a private page
- **WHEN** a visitor opens the page of a user who does not share their feedback
- **THEN** it says the user keeps their feedback private and shows no feedback items or counts

#### Scenario: Private user with annotations
- **WHEN** a visitor opens the page of a user who keeps their feedback private and wrote 3 annotations
- **THEN** the 3 annotations are listed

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

### Requirement: Annotations on the user page
A user page SHALL list the annotations its user wrote, newest first, 20 per page and paged separately from the feedback, with the total. Each SHALL show its battle, linking to the line, the line's text with the annotated phrase marked, the explanation, the date, and its likes and dislikes. An annotation of a line that is hidden or no longer in its battle SHALL NOT be shown or counted.

#### Scenario: Annotated phrase
- **WHEN** a visitor opens the page of a user who explained a phrase in a line
- **THEN** the line is shown with that phrase marked, above the explanation, and the battle's name links to that line

#### Scenario: Hidden line
- **WHEN** an admin hides a line the user annotated
- **THEN** the annotation is neither listed nor counted on their page

#### Scenario: Paging one list
- **WHEN** a visitor on page 2 of the feedback goes to page 2 of the annotations
- **THEN** the feedback stays on page 2

#### Scenario: No annotations
- **WHEN** a user wrote no annotations
- **THEN** their page says so

### Requirement: Avatar on the user page
The user page SHALL show a circular avatar beside the username at the top. It SHALL be the user's profile picture when they have one. Otherwise, or when the picture fails to load, it SHALL show capital initials: the first letter of the first name and of the surname, or of the one that is set, and when neither is set, the first letter of the username. The avatar SHALL be decorative to assistive technology, since the username is next to it.

#### Scenario: User with a picture
- **WHEN** a visitor opens the page of a user whose profile has a picture
- **THEN** the picture is shown in a circle beside the username

#### Scenario: User with a name and no picture
- **WHEN** a visitor opens the page of Ralph Largo, who has no picture
- **THEN** the avatar shows "RL"

#### Scenario: User with no name and no picture
- **WHEN** a visitor opens the page of `fan123`, who has no names and no picture
- **THEN** the avatar shows "F" and the email is not revealed

#### Scenario: Picture fails to load
- **WHEN** the user's picture cannot be loaded
- **THEN** the avatar shows their initials instead of a broken picture
