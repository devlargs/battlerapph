## ADDED Requirements

### Requirement: Views of the review
The review SHALL have a By line view, which it starts with, and a One by one view with a row per draft. By line SHALL list each line once, with all its drafts highlighted in its text, and below it each draft's checkbox, syllables, sounds, rhyme and Edit button. A line with several drafts SHALL also have a checkbox for all of them. Changing the view SHALL keep what was ticked and edited. The browser SHALL remember the view.

#### Scenario: Line with four multis
- **WHEN** line 128 has four drafts and the admin is in the By line view
- **THEN** its text is listed once with the four multis highlighted, and each can be unticked or edited alone

#### Scenario: Whole line
- **WHEN** an admin unticks the line's own checkbox
- **THEN** all drafts of that line are left out, and ticking it again takes them all

#### Scenario: Changing the view
- **WHEN** an admin unticks a draft and picks One by one
- **THEN** each draft has its own row, that draft is still unticked, and the next review opens in One by one

### Requirement: Showing what a draft rhymes with
Pointing at the text that says what a draft rhymes with, or focusing it, SHALL make the draft's syllables and those it rhymes with stand out in the list. A rhyming multi that cannot be seen in the list SHALL be shown with its line next to that text. Pressing the text SHALL scroll the list to the rhyming multi.

#### Scenario: Rhyming line in sight
- **WHEN** an admin points at "rhymes with line 129" on a draft of line 128
- **THEN** the draft and the rhyming syllables of line 129 stand out, and stop doing so when the pointer leaves

#### Scenario: Rhyming line out of sight
- **WHEN** the rhyming multi is scrolled out of the list or was saved before
- **THEN** its line is shown next to the text with its syllables highlighted
