## ADDED Requirements

### Requirement: Pages are served from near the audience
The production website SHALL run in Railway's Southeast Asia (Singapore) region, so a page already in the server's cache reaches a visitor in the Philippines without crossing the Pacific.

#### Scenario: Cached page from the Philippines
- **WHEN** a visitor in the Philippines, on an already open connection, requests a page the server has cached
- **THEN** the median time to first byte is under 100 ms
