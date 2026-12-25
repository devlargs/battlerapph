# battle-reviews Specification

## Purpose

Defines what a battle review holds, who may write, edit and delete one, the posting limit, and the public list of a battle's reviews with its total and average rating.

## Requirements

### Requirement: Writing a review
A signed-in user SHALL be able to post one review per battle with a rating from 1 to 5 and a text of 1 to 2000 characters, and later edit its rating and text or delete it. A caller without a session SHALL NOT be able to post. The eleventh review by one user within an hour SHALL be refused.

#### Scenario: Second review of the same battle
- **WHEN** a user who already reviewed a battle posts another review for it
- **THEN** the post is refused

#### Scenario: Rating out of range
- **WHEN** a user posts a review with rating 6
- **THEN** the post is refused

#### Scenario: Editing someone else's review
- **WHEN** a user tries to change another user's review
- **THEN** nothing changes

### Requirement: Removing reviews
The author SHALL be able to delete their own review and admins SHALL be able to delete any review. Deleting an account or a battle SHALL delete its reviews.

#### Scenario: Admin removes a review
- **WHEN** an admin deletes another user's review
- **THEN** it no longer appears on the battle

### Requirement: Public review list
Anyone SHALL be able to read a battle's reviews, newest first, each with its rating, text, date and the author's username, together with the total number of reviews and the average rating to one decimal (none when there are no reviews). No other profile detail SHALL be exposed.

#### Scenario: Average
- **WHEN** a battle has reviews rated 5, 4 and 4
- **THEN** the total is 3 and the average is 4.3
