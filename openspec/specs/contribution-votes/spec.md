# contribution-votes Specification

## Purpose
Defines who may like or dislike an annotation or a feedback item, what is public about those votes, and how they add up to a user's props.

## Requirements

### Requirement: Liking and disliking a contribution
A signed-in user SHALL be able to like or dislike an annotation or a feedback item written by someone else, switch between the two, or take the vote back. Each account SHALL hold at most one vote per contribution. A user SHALL NOT be able to vote on their own contribution. A vote SHALL be refused on a contribution the public cannot see: private or withdrawn feedback, and anything about a line that is hidden or no longer in its battle.

#### Scenario: First like
- **WHEN** a signed-in user likes an annotation nobody voted on
- **THEN** it shows 1 like and 0 dislikes, and their like is marked as theirs

#### Scenario: Switching
- **WHEN** a user who liked an item dislikes it
- **THEN** the item loses their like and gains one dislike

#### Scenario: Taking it back
- **WHEN** a user presses Like on an item they already like
- **THEN** their vote is removed

#### Scenario: Own contribution
- **WHEN** a user tries to like their own annotation, on the site or through the API
- **THEN** nothing is stored, and the site shows them the counts without buttons to press

#### Scenario: Private feedback
- **WHEN** a user votes through the API on feedback whose author does not share it
- **THEN** the vote is refused

#### Scenario: Signed-out visitor
- **WHEN** a signed-out visitor presses Like
- **THEN** the sign-in dialog opens and nothing is stored

#### Scenario: Vote not saved
- **WHEN** a vote cannot be saved
- **THEN** the counts go back to what they were and the visitor is told

### Requirement: Public counts without names
Anyone SHALL be able to read how many likes and dislikes a public contribution has. A signed-in caller SHALL also learn their own vote. Nobody SHALL be able to read who voted, or any count of a contribution the public cannot see.

#### Scenario: Reading voters
- **WHEN** any user tries to read the stored votes directly
- **THEN** the read is refused

#### Scenario: Counts of private feedback
- **WHEN** a visitor asks for the counts of feedback its author does not share
- **THEN** no counts are returned

### Requirement: Props
A user's props SHALL be the likes minus the dislikes on all their contributions the public can see, so the number can be negative. Votes on contributions the public cannot see SHALL NOT count, and SHALL count again once the contribution is public again.

#### Scenario: Likes and dislikes
- **WHEN** a user's annotation has 3 likes and 1 dislike and their shared feedback has 1 like
- **THEN** they have 3 props

#### Scenario: Feedback turned private
- **WHEN** that user stops sharing their feedback
- **THEN** they have 2 props

### Requirement: Votes leave with their account or contribution
Deleting an account SHALL delete the votes it gave, and deleting a contribution SHALL delete the votes on it. Counts and props SHALL follow.

#### Scenario: Deleted voter
- **WHEN** a user who liked an annotation deletes their account
- **THEN** the annotation has one like fewer
