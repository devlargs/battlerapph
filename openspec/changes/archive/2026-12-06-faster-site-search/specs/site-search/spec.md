# Spec Delta

## ADDED Requirements

### Requirement: Search box responds within the visitor timeout
The search box SHALL answer every non-blank query, of any length, without hitting the database timeout for anonymous visitors, and each call SHALL do a bounded amount of work. On the production dataset, a query SHALL return in under 1 second on the database, even when the query matches tens of thousands of verse lines.

#### Scenario: One-letter query
- **WHEN** a visitor types `a`
- **THEN** the dialog shows grouped emcee, battle and event results instead of an error

#### Scenario: Common two-letter query
- **WHEN** a visitor types `lo`, which appears in tens of thousands of lines
- **THEN** results come back within the timeout

### Requirement: Verse results come from a bounded candidate set
Verse results SHALL be the best-ranked lines from a bounded set of candidates, not from every matching line. Lines whose words equal the query words come first, then lines with words that start with each query word, then (for queries of 3 or more characters) lines that contain the query as a substring. Queries shorter than 2 characters SHALL return no verse lines, enforced on the server. The search box SHALL NOT show a total count of matching verse lines.

#### Scenario: Exact word preferred
- **WHEN** a visitor searches `tugma` and some lines contain the word `tugma` while others contain only `tugmaan`
- **THEN** lines containing `tugma` are among the candidates even when many lines start with `tugma`

#### Scenario: Substring needs three characters
- **WHEN** a visitor searches `ul`
- **THEN** verse results only include lines with a word starting with `ul`, not lines that merely contain `ul` inside a word

#### Scenario: One character returns no verses
- **WHEN** a visitor searches `u`
- **THEN** the verse group is empty while other groups can still match

### Requirement: No unbounded public line search
Anonymous and signed-in visitors SHALL NOT be able to call a line search that scans or counts every matching lyric line; the site's verse search goes only through the bounded search box function and per-battle reads.

#### Scenario: Calling the full line search with the public key
- **WHEN** a client calls `web_search_lines` with the anon key
- **THEN** the call is refused with a permission error
