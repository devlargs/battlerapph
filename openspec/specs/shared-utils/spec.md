# shared-utils Specification

## Purpose
One platform-neutral set of helpers that the website, the admin console and the future mobile app all use, so the same input gives the same answer in every client.

## Requirements

### Requirement: Platform-neutral package
The shared utilities SHALL run unchanged in a browser, during server rendering and in React Native. They SHALL use no UI framework, DOM, Node-only API, environment variable or third-party runtime package.

#### Scenario: Imported outside a browser
- **WHEN** a client with no DOM and no environment variables imports any shared helper
- **THEN** the import succeeds and the helper returns the same result it returns in the browser

### Requirement: One copy of each shared helper
The website and the admin console SHALL use the shared helper wherever one exists and SHALL NOT keep their own copy of it.

#### Scenario: Duplicate removed
- **WHEN** both apps need a battle's YouTube thumbnail
- **THEN** both get it from the shared helper and neither app defines its own

### Requirement: YouTube video id
Given a YouTube watch, embed or youtu.be link, or a bare 11-character id, the helper SHALL return the 11-character video id. Given anything else it SHALL return nothing.

#### Scenario: Short link
- **WHEN** the input is `https://youtu.be/dQw4w9WgXcQ?t=42`
- **THEN** the result is `dQw4w9WgXcQ`

#### Scenario: Not a YouTube link
- **WHEN** the input is `https://vimeo.com/123` or blank
- **THEN** the result is empty

### Requirement: YouTube URLs
For a video id, the helpers SHALL build the watch URL `https://www.youtube.com/watch?v=<id>` and the thumbnail URL `https://i.ytimg.com/vi/<id>/hqdefault.jpg`. Every thumbnail size SHALL use the `i.ytimg.com` host, which receives no YouTube account cookies. A missing id SHALL give no thumbnail.

#### Scenario: Thumbnail
- **WHEN** the thumbnail is requested for `dQw4w9WgXcQ`
- **THEN** the result is `https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg`

### Requirement: Clip timestamp
A number of seconds SHALL format as minutes and two-digit seconds (`m:ss`), dropping fractions. Negative or non-numeric input SHALL format as `0:00`.

#### Scenario: Over a minute
- **WHEN** 125.9 seconds is formatted
- **THEN** the result is `2:05`

#### Scenario: Bad input
- **WHEN** -3 or NaN is formatted
- **THEN** the result is `0:00`

### Requirement: Featured month
The current month SHALL be given as `YYYY-MM` in Philippine time (UTC+8), whatever the device's time zone. A `YYYY-MM` value SHALL be labelled as the full month name and year in English. A value that is not a month SHALL be returned unchanged.

#### Scenario: Month label
- **WHEN** `2026-03` is labelled
- **THEN** the result is `March 2026`

#### Scenario: Unparseable month
- **WHEN** `soon` is labelled
- **THEN** the result is `soon`

#### Scenario: First hours of a month in the Philippines
- **WHEN** the current month is asked for at 2026-02-28T19:00:00Z (1 March 03:00 in the Philippines)
- **THEN** the result is `2026-03`

### Requirement: Short display date
A date SHALL display as the short English month, two-digit day and year of its calendar day in Philippine time (UTC+8), whatever the device's time zone. A missing or unreadable date SHALL display as `-`.

#### Scenario: Valid date
- **WHEN** `2026-03-05T04:00:00Z` is displayed
- **THEN** the result is `Mar 05, 2026`

#### Scenario: Midnight in the Philippines
- **WHEN** `2024-03-09T16:00:00Z` (10 March 00:00 in the Philippines) is displayed on a device set to UTC
- **THEN** the result is `Mar 10, 2024`

#### Scenario: Invalid date
- **WHEN** `not a date` is displayed
- **THEN** the result is `-`

### Requirement: ISO calendar date
A date SHALL display as its `YYYY-MM-DD` calendar date in Philippine time (UTC+8), whatever the device's time zone. A missing or unreadable date SHALL display as `-`.

#### Scenario: Midnight in the Philippines
- **WHEN** `2024-03-09T16:00:00Z` is displayed
- **THEN** the result is `2024-03-10`

#### Scenario: Late-evening UTC time
- **WHEN** `2026-03-05T23:30:00Z` (6 March 07:30 in the Philippines) is displayed
- **THEN** the result is `2026-03-06`

#### Scenario: Midnight UTC
- **WHEN** `2026-03-05T00:00:00Z` is displayed
- **THEN** the result is `2026-03-05`

#### Scenario: Missing date
- **WHEN** no date is given
- **THEN** the result is `-`

### Requirement: Battle format labels
The battle formats SHALL be `ONE_VS_ONE`, `ONE_VS_ONE_VS_ONE`, `TWO_VS_TWO`, `THREE_VS_THREE`, `FIVE_VS_FIVE` and `ROYAL_RUMBLE`, in that order. Short labels SHALL be 1v1, 1v1v1, 2v2, 3v3, 5v5 and Royal Rumble. Long labels SHALL be 1 on 1, 1 on 1 on 1 (3-way), 2 on 2, 3 on 3, 5 on 5 and Royal Rumble.

#### Scenario: Short label
- **WHEN** the short label of `THREE_VS_THREE` is requested
- **THEN** the result is `3v3`

#### Scenario: Three-way label
- **WHEN** the short label of `ONE_VS_ONE_VS_ONE` is requested
- **THEN** the result is `1v1v1`

#### Scenario: Missing format
- **WHEN** the short label of an empty format is requested
- **THEN** the result is `1v1`

#### Scenario: Unknown format
- **WHEN** the short label of `TAG_TEAM` is requested
- **THEN** the result is `TAG TEAM`

### Requirement: View counts
View counts SHALL display as `<n> views` below 1,000, as whole thousands with `K` below a million, and with one decimal and `M` from a million. A missing or non-positive count SHALL display as `0 views`.

#### Scenario: Millions
- **WHEN** 1,250,000 views are displayed
- **THEN** the result is `1.3M views`

#### Scenario: Thousands
- **WHEN** 12,400 views are displayed
- **THEN** the result is `12K views`

### Requirement: Truncated text
Text SHALL have its whitespace collapsed. If it is longer than the limit, it SHALL be cut at the last word boundary when that keeps at least 60% of the limit, have trailing punctuation removed, and end with an ellipsis. The result SHALL never exceed the limit.

#### Scenario: Long description
- **WHEN** a 300-character description is truncated to 160
- **THEN** the result is at most 160 characters, ends with `…` and does not end mid-word

### Requirement: HTML to plain text
HTML SHALL become plain text: tags are removed, the common entities (`&nbsp;`, `&amp;`, `&lt;`, `&gt;`, `&quot;`, `&#39;`, `&apos;`) are decoded, and whitespace is collapsed.

#### Scenario: Paragraph
- **WHEN** `<p>Tom &amp; Jerry</p>` is converted
- **THEN** the result is `Tom & Jerry`

### Requirement: Search highlight segments
Text SHALL split into an ordered list of segments that together reproduce the text exactly. A segment is marked as a match when it equals any whitespace-separated query term, ignoring case. Regex characters in the query SHALL be matched literally.

#### Scenario: Highlighting a term
- **WHEN** `Loonie vs Abra` is split for the query `abra`
- **THEN** the segments are `Loonie vs ` (no match) and `Abra` (match)

#### Scenario: Empty query
- **WHEN** the query is blank
- **THEN** there is a single non-matching segment holding the whole text

### Requirement: Search patterns
A search term SHALL become a case-insensitive "contains" pattern with its `%`, `_` and `\` characters escaped. A quoted variant SHALL also escape `"` and `\` so the pattern can sit inside a list of OR filters.

#### Scenario: Wildcard in the term
- **WHEN** the term is `100%`
- **THEN** the pattern is `%100\%%`

### Requirement: Page ranges
Page `p` of size `n` SHALL cover rows `(p-1)·n` to `p·n-1`, with pages below 1 treated as 1. Page info SHALL report the total count, total pages, current page, and whether there is a next or previous page.

#### Scenario: Second page
- **WHEN** page 2 of size 10 is requested out of 25 rows
- **THEN** the range is rows 10 to 19, there are 3 pages, and both a next and a previous page exist

### Requirement: Random order
Shuffling SHALL return a new list with the same items in random order and SHALL leave the input unchanged. A random page SHALL be between 1 and the number of pages, and SHALL be 1 when there are no items.

#### Scenario: Shuffle keeps items
- **WHEN** `[1, 2, 3]` is shuffled
- **THEN** the result holds 1, 2 and 3 once each and the input is still `[1, 2, 3]`

### Requirement: Display name helpers
A MACRO_CASE name SHALL become Title Case words. A person's name SHALL give its initials, one per word.

#### Scenario: Setting name
- **WHEN** `MAINTENANCE_MODE` is formatted
- **THEN** the result is `Maintenance Mode`

#### Scenario: Initials
- **WHEN** the initials of `Juan Dela Cruz` are requested
- **THEN** the result is `JDC`

### Requirement: Tournament bracket helpers
The package SHALL provide the single-elimination bracket rules shared by every app: the number of rounds for a bracket size, round names, each match's sides (stored for the opening round, otherwise the winner of the feeding match), the champion, and which half of the bracket (left, right, or the final) a match is drawn in.

#### Scenario: Sides from feeders
- **WHEN** opening match 1 is won by Shehyee and opening match 2 by Slockone
- **THEN** the sides of quarterfinal 1 are Shehyee on top and Slockone on the bottom

#### Scenario: Halves of a round
- **WHEN** the halves of the 8-match opening round of a 16-entrant bracket are requested
- **THEN** matches 1 to 4 are on the left and matches 5 to 8 on the right

#### Scenario: The final
- **WHEN** the half of the final is requested
- **THEN** it is the centre, on neither side

### Requirement: Google Maps addresses
The package SHALL tell whether an address is a Google Maps embed address, whether it is a Google Maps link, and read from an embed address the link to the place it shows and its coordinates. Coordinates SHALL be given only when the map is centred on a pin (at most 7 decimals). An embed address whose map description (`pb`) is cut short or malformed SHALL NOT count as an embed address, nor as a Google Maps link, but the place link SHALL still be read from it when it names the place.

#### Scenario: Embed address of a place
- **WHEN** given an embed address with a place id
- **THEN** it returns a link that opens that place on Google Maps

#### Scenario: Share link
- **WHEN** given `https://maps.app.goo.gl/abc`
- **THEN** it is a Google Maps link and not an embed address

#### Scenario: Cut-off embed address
- **WHEN** given an embed address whose `pb` announces 18 parts and holds 17, with a place id
- **THEN** it is neither an embed address nor a Google Maps link, and its place link opens that place

### Requirement: Battle round names
The package SHALL provide the round numbers reserved for the sections Intro (before round 1), Judging and Results (after every numbered round), a short and a full name for any round, a check for numbered rounds, and reading a round from typed text.

#### Scenario: Names
- **WHEN** the names of round 2 and of Judging are requested
- **THEN** the short names are "R2" and "Judging" and the full names "Round 2" and "Judging"

#### Scenario: Order
- **WHEN** Results, round 3, Intro, Judging and round 1 are sorted by number
- **THEN** the order is Intro, round 1, round 3, Judging, Results

#### Scenario: Typed text
- **WHEN** "intro", "R6", "6", "0" and "Halftime" are read
- **THEN** the results are Intro, round 6, round 6, nothing and nothing
