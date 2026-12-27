# Verse editing

## ADDED Requirements

### Requirement: Has video switch on the Verses page
The Verses page SHALL offer a "Has video" switch in its "Advanced filters" panel, off by default, that lists only battles with a YouTube video, promo battles included, and returns to page 1. It SHALL combine with the search, the All/Complete/Incomplete filter, the Status dropdown and "Most Viewed", and "Clear Filters" SHALL turn it off.

#### Scenario: Empty transcripts with a video
- **WHEN** an admin picks the status "Empty" and turns on "Has video"
- **THEN** only Empty battles with a YouTube video are listed, from page 1, and the Advanced filters button shows the number 2

#### Scenario: Turning it off
- **WHEN** an admin turns "Has video" off
- **THEN** battles without a video are listed again

#### Scenario: Clearing
- **WHEN** an admin clicks "Clear Filters" with "Has video" on
- **THEN** the switch is off and battles with and without a video are listed
