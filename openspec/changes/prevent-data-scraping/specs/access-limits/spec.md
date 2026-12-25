# Spec Delta

## Purpose

Defines how many pages and archive reads one visit or one network address
may ask the site for in a period, who is exempt, who is refused outright and
what is recorded, so copying the archive is slow and visible while ordinary
reading is never interrupted.

## ADDED Requirements

### Requirement: Visits
A browser or the app SHALL be able to ask the site for a visit: an opaque id the server remembers. Browsers SHALL receive it as a cookie that scripts cannot read (`HttpOnly`, `Secure`, `SameSite=Lax`, one day); the app SHALL receive it in the answer and send it back in a header. A page SHALL ask only after it has loaded, never as part of a cached page. Asking again with a visit the server still knows SHALL keep that visit.

#### Scenario: First page of a new visitor
- **WHEN** a visitor with no visit opens a battle page
- **THEN** the page is served without a cookie, and once it has loaded the browser asks for a visit and receives the cookie

#### Scenario: Asking twice
- **WHEN** a browser that holds a known visit asks for a visit again
- **THEN** it keeps the same visit and no new one is counted

#### Scenario: The app
- **WHEN** the app asks for a visit
- **THEN** it receives the id in the answer and sends it with every archive read

### Requirement: New visits per address
One network address SHALL receive at most 30 new visits in any hour. Past that, asking for a visit SHALL answer 429 and the request continues as one without a visit.

#### Scenario: Script minting visits
- **WHEN** one address asks for a 31st new visit within an hour
- **THEN** the answer is 429 and no visit is created

### Requirement: Transcript budget
A battle page and a battle detail read SHALL each count as one transcript. A visit SHALL get at most 30 transcripts in any 10 minutes and 200 in any 24 hours. Requests without a visit SHALL share, per network address, 20 in any 10 minutes and 300 in any 24 hours. All requests from one network address together, with or without visits, SHALL get at most 600 in any 24 hours.

#### Scenario: Reader on a long session
- **WHEN** a visitor opens 25 battles in 10 minutes
- **THEN** every one is served

#### Scenario: Visit past its 10-minute budget
- **WHEN** a visit asks for a 31st transcript within 10 minutes
- **THEN** the answer is 429 with `Retry-After`

#### Scenario: Script without cookies
- **WHEN** a client that keeps no cookie requests its 21st battle page from one address within 10 minutes
- **THEN** the answer is 429

#### Scenario: Many visits from one address
- **WHEN** visits from one address have received 600 transcripts in 24 hours
- **THEN** the next transcript for any of them answers 429

#### Scenario: Other pages are not transcripts
- **WHEN** a visitor opens the battles list, an emcee page or a battle's watch page
- **THEN** no transcript is counted for the page itself

### Requirement: Page budget
A visit SHALL get at most 120 pages in any 10 minutes. Requests without a visit SHALL share, per network address, 60 pages in any 10 minutes. Every page of the site, the sitemaps and the guide for AI assistants count; files such as scripts, styles, fonts and pictures, `robots.txt` and the files under `/.well-known/` do not.

#### Scenario: Browsing quickly
- **WHEN** a visitor opens 100 pages in 10 minutes
- **THEN** every one is served

#### Scenario: Crawl without a visit
- **WHEN** one address without a visit requests a 61st page within 10 minutes
- **THEN** the answer is 429

#### Scenario: Assets are free
- **WHEN** a page loads its scripts, styles, fonts and pictures
- **THEN** none of them counts against a budget and none is ever answered with 429

#### Scenario: Cached page
- **WHEN** a page is served from the server's cache
- **THEN** it counts against the budget exactly as a freshly rendered page does

### Requirement: Read budget
A visit SHALL get at most 600 archive reads in any 10 minutes. Requests without a visit SHALL share, per network address, 60 reads in any 10 minutes. Reads that return lyric lines from a search SHALL also be limited, per visit, to 200 in any 10 minutes and 2,000 in any 24 hours.

#### Scenario: Typing in the search box
- **WHEN** a visitor types several queries and each keystroke asks for results
- **THEN** every result arrives

#### Scenario: Paging through lyric search
- **WHEN** a visit asks for a 201st page of lyric search results within 10 minutes
- **THEN** the answer is 429

#### Scenario: Reads without a visit
- **WHEN** one address without a visit sends a 61st read within 10 minutes
- **THEN** the answer is 429

### Requirement: Answer past a budget
A request past a budget SHALL be answered with 429, a `Retry-After` giving the seconds until the budget frees, and `cache-control: no-store`. A page SHALL get a short notice with no scripts, marked not for indexing; a read SHALL get JSON naming the reason. Nothing SHALL be asked of the database for a refused request, and a refusal SHALL NOT be stored in the page cache.

#### Scenario: Page refused
- **WHEN** a battle page is requested past a budget
- **THEN** the answer is 429 with `Retry-After`, a plain notice, and the next visitor to that page still gets the real page

#### Scenario: Read refused
- **WHEN** an archive read is requested past a budget
- **THEN** the answer is 429 with `Retry-After` and a JSON body, and the site shows "Too many requests" instead of failing silently

#### Scenario: Budget frees
- **WHEN** the time in `Retry-After` has passed
- **THEN** the same request is served

### Requirement: Signing in changes no budget
A signed-in visitor SHALL have the same budgets as any other visit, and the site SHALL NOT need to know who a visitor is to apply them.

#### Scenario: Account used to read more
- **WHEN** a signed-in user goes past a visit budget
- **THEN** the answer is 429, as for a signed-out visitor

### Requirement: Network address
Budgets per address SHALL use the address reported by the host's edge for the connection, never one a client can set in a header. IPv6 addresses SHALL be grouped by their /64.

#### Scenario: Forged address header
- **WHEN** a client sends its own forwarded-address header with each request
- **THEN** its requests are still counted under its real address

#### Scenario: IPv6 rotation
- **WHEN** a client changes the last 64 bits of its IPv6 address between requests
- **THEN** its requests are counted together

### Requirement: Verified search crawlers are not limited
Requests from Google's and Bing's search crawlers SHALL NOT count against any budget once the crawler is verified: the address's reverse DNS name ends in the crawler's published domain and that name resolves back to the same address. Until an address is verified its requests SHALL be served under the ordinary budgets, and a DNS failure SHALL leave it an ordinary requester.

#### Scenario: Googlebot crawling the archive
- **WHEN** a verified Googlebot address requests 2,000 pages in an hour
- **THEN** every one is served

#### Scenario: Lookup fails
- **WHEN** the DNS lookup for a claimed crawler times out
- **THEN** the request is served under the ordinary budgets and the claim is checked again later

### Requirement: Impostor crawlers are refused
A request whose user agent claims to be a verified search crawler, from an address whose DNS shows it is not, SHALL be refused with 403 for 24 hours. Other requests from that address SHALL NOT be affected.

#### Scenario: Script posing as Googlebot
- **WHEN** a client at an address that does not belong to Google keeps sending Googlebot's user agent
- **THEN** once the check completes its requests answer 403

#### Scenario: Neighbour on the same address
- **WHEN** a browser shares that address and sends its own user agent
- **THEN** it is served as usual

### Requirement: Bulk crawlers are refused
Requests whose user agent is on the site's list of bulk crawlers (crawlers that collect for AI training or for commercial data sets, such as GPTBot, ClaudeBot, CCBot, Bytespider, AhrefsBot and SemrushBot) SHALL be refused with 403 on every address except `/robots.txt`. Assistants that fetch a page to answer one person's question SHALL NOT be on the list. The list SHALL be the one `robots.txt` is built from.

#### Scenario: Training crawler
- **WHEN** a client with GPTBot's user agent requests a battle page
- **THEN** the answer is 403

#### Scenario: Reading the rules
- **WHEN** the same client requests `/robots.txt`
- **THEN** it receives the rules, which disallow it

#### Scenario: Assistant answering a question
- **WHEN** a client with ChatGPT-User's user agent requests a battle page
- **THEN** the page is served under the ordinary budgets

### Requirement: Probing is recorded
A request to the read address for a name that is not an archive read SHALL be recorded as a probe. After 5 probes in an hour, that visit, or that address's requests without a visit, SHALL be refused with 403 on the read address for one hour.

#### Scenario: Guessing function names
- **WHEN** a client without a visit asks the read address for six names that are not archive reads within an hour
- **THEN** the sixth and its further reads answer 403 for an hour, while visitors with a visit on the same address are served

### Requirement: Refusals are recorded
Each refusal SHALL be written to the server's log as one line with the time, the reason, the network address, the user agent and the path, at most once a minute per address and reason. The first time in a day a visit or an address uses half of a 24-hour budget SHALL be logged too. No account identity SHALL be recorded.

#### Scenario: Finding who is copying
- **WHEN** an address has been refused for going past the transcript budget
- **THEN** the log names that address, its user agent and the budget

#### Scenario: Early warning
- **WHEN** an address reaches 300 transcripts in 24 hours
- **THEN** one line says it has used half of the daily budget

#### Scenario: Flood of refusals
- **WHEN** an address is refused 500 times in a minute
- **THEN** the log holds one line for it, not 500

### Requirement: Observe setting
When the server's `ACCESS_LIMITS` setting is `observe`, no request SHALL be refused by this capability; every request that would have been refused SHALL be logged as such. With any other value, or none, the limits SHALL be enforced.

#### Scenario: Tuning before enforcing
- **WHEN** the setting is `observe` and an address goes past the page budget
- **THEN** its pages are still served and the log says they would have been refused

#### Scenario: Setting missing
- **WHEN** the server runs without the setting
- **THEN** requests past a budget answer 429

### Requirement: Counts live in the running server
Budgets, visits and crawler checks SHALL be kept by the running server only. After a restart every count SHALL start from zero, and a visit from before the restart SHALL be treated as a request without a visit until the client asks for a new one.

#### Scenario: Visitor across a deploy
- **WHEN** a visitor holds a visit cookie from before a deploy and opens a page
- **THEN** the page is served, and the browser receives a new visit after it loads
