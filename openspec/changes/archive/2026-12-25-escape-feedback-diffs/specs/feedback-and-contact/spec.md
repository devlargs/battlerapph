## ADDED Requirements

### Requirement: Feedback text is shown as text

The admin console SHALL show the current and suggested text of every feedback item (battle, emcee, league, venue and lyric line) as plain text, with changed words highlighted, and SHALL NOT interpret any markup in either text.

#### Scenario: Suggestion with markup

- **WHEN** an admin opens feedback whose suggested text is `<img src=x onerror="alert(1)">`
- **THEN** the review shows those characters literally and no script runs

#### Scenario: Nothing to compare against

- **WHEN** the current value is empty and the suggestion holds markup
- **THEN** the suggestion is still shown as plain text
