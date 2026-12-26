## ADDED Requirements

### Requirement: Battles without a video in lists
Every list of battles on the website SHALL keep a battle that has no video yet, with a placeholder where its thumbnail would be, and SHALL NOT show it with 0 views. The battles list, search box, league page, event page and emcee battle history SHALL say "No video yet" in place of the view count; the year page and the "More from <emcee>" lists MAY leave the count out.

#### Scenario: Battle list
- **WHEN** a visitor finds a battle that has no video yet in the battles list
- **THEN** its row says "No video yet" and shows no view count

#### Scenario: Battle with an uncounted video
- **WHEN** a listed battle has a video whose views were never counted
- **THEN** its row in the battles list does not say "No video yet"

