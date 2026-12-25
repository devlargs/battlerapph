# Spec Delta

## Purpose

Defines who can read archive data (battles, emcees, events, venues, leagues,
tournaments, lyrics, annotations and reviews) and through which door, so the
only ways to it are the site's own pages and its read address, never the
database's public API.

## ADDED Requirements

### Requirement: The public key cannot read the archive
The database API SHALL NOT return archive data to a caller that presents only the public key, with or without the session of a signed-in user who is not an admin. Archive tables and views SHALL return no rows or a permission error, and archive functions SHALL answer with a permission error.

#### Scenario: Listing a content table with the public key
- **WHEN** a client with the public key and no session asks the database API for emcees
- **THEN** it receives no emcees

#### Scenario: Calling an archive function with the public key
- **WHEN** a client with the public key calls the battle detail function for a real battle
- **THEN** the call is refused with a permission error

#### Scenario: Signed-in plain user
- **WHEN** a signed-in user with role `user` calls the battle search function through the database API
- **THEN** the call is refused with a permission error

#### Scenario: Every battle address in one answer
- **WHEN** a client with the public key calls the function that feeds the sitemap
- **THEN** the call is refused with a permission error

### Requirement: Own data stays reachable
A signed-in user SHALL still read and write what is theirs through the database API: their profile, their annotations, their reviews and their feedback. Site settings SHALL stay readable by anyone.

#### Scenario: Author saves an annotation
- **WHEN** a signed-in user adds an annotation to a line
- **THEN** it is stored and returned to them

#### Scenario: Own feedback history
- **WHEN** a signed-in user opens their feedback history
- **THEN** their own items are listed

#### Scenario: Site settings
- **WHEN** a client with the public key reads the site settings
- **THEN** the settings are returned

### Requirement: The site reads with a site key
The website's server SHALL read archive data by presenting a site key that only the server holds. A request to the database API with the public key and a valid site key SHALL be able to run every archive read. A request with a missing or wrong site key SHALL be treated exactly like one with the public key alone.

#### Scenario: Page rendered on the server
- **WHEN** the server renders a battle page
- **THEN** the battle and its transcript are read and the page answers 200

#### Scenario: Wrong site key
- **WHEN** a client presents the public key and a site key the database does not know
- **THEN** archive functions are refused as they are without a key

### Requirement: The site key unlocks reads only
A request carrying the site key SHALL NOT be able to change any record, read contact messages, feedback, profiles or the lyric tables directly, or run an admin function.

#### Scenario: Writing with the site key
- **WHEN** a request with the site key inserts a league
- **THEN** the insert is refused

#### Scenario: Inbox with the site key
- **WHEN** a request with the site key reads contact messages or feedback
- **THEN** no rows are returned

#### Scenario: Profiles with the site key
- **WHEN** a request with the site key reads the profiles table
- **THEN** no rows are returned

### Requirement: The site key never reaches a client
The site key SHALL be read only on the server, from a setting whose name does not start with `VITE_`. It SHALL NOT appear in any script, page or response the site sends, and the checks on `staging` SHALL fail when a production build contains it.

#### Scenario: Built scripts
- **WHEN** a production build is searched for the site key's value
- **THEN** it is found in no file the browser can download

#### Scenario: Server without a key
- **WHEN** the server starts without a site key, or with one the database refuses
- **THEN** it logs that archive reads will fail, and archive pages answer 500 instead of an empty page

### Requirement: Replacing the site key
A site key SHALL be replaceable without a code change: once a new key is registered and the old one removed, the old key SHALL unlock nothing. Two keys SHALL be able to work at the same time, so the swap needs no downtime.

#### Scenario: Old key after a swap
- **WHEN** the old key has been removed from the database and a request presents it
- **THEN** archive functions are refused

#### Scenario: During a swap
- **WHEN** both the old and the new key are registered
- **THEN** requests with either key are served

### Requirement: Read address
The site SHALL offer one address through which a browser or the mobile app asks for archive data by naming an archive read and sending its arguments as a JSON object of at most 4 KB with POST. It SHALL answer with the read's result as JSON, never cached and marked as not for indexing.

#### Scenario: Reading a battle
- **WHEN** the browser posts a battle's slug to the read address for battle details
- **THEN** it receives the same battle data the server would render, with `cache-control: no-store`

#### Scenario: Nothing matches
- **WHEN** the read finds nothing for the given slug
- **THEN** the answer is 200 with `null`, as the function itself answers

#### Scenario: Wrong method
- **WHEN** a client sends GET to the read address
- **THEN** the answer is 405

#### Scenario: Oversized arguments
- **WHEN** a client posts a body larger than 4 KB or one that is not a JSON object
- **THEN** the answer is 400 and nothing is asked of the database

### Requirement: Only listed archive reads
The read address SHALL serve only the archive reads the site's pages and the app use. It SHALL NOT serve the sitemap reads, the guide's reads, the full line search, any admin function or any name that is not on the list; those SHALL answer 404.

#### Scenario: Sitemap read
- **WHEN** a client asks the read address for the sitemap read
- **THEN** the answer is 404

#### Scenario: Unknown name
- **WHEN** a client asks the read address for a name that is not an archive read
- **THEN** the answer is 404 and nothing is asked of the database

### Requirement: Read address is not for other websites
The read address SHALL send no cross-origin permission headers, and SHALL refuse with 403 a request whose `Origin` is another site or whose `Sec-Fetch-Site` is `cross-site`. Requests without those headers, as the mobile app sends, SHALL be served.

#### Scenario: Another website's page
- **WHEN** a script on another website calls the read address from a visitor's browser
- **THEN** the answer is 403 and the browser gives the script nothing

#### Scenario: The site's own page
- **WHEN** a page of the site calls the read address
- **THEN** the read is served

#### Scenario: The mobile app
- **WHEN** the app calls the read address with no `Origin` header
- **THEN** the read is served

### Requirement: Read errors keep their meaning
When the database refuses or fails a read, the read address SHALL answer with a status of 400 or above and a JSON body carrying the database's message, so the site and the app show the same message as before.

#### Scenario: Function raises an error
- **WHEN** an archive read raises "battle not found"
- **THEN** the answer is an error whose message is "battle not found"

#### Scenario: Maintenance
- **WHEN** maintenance mode is on and a client calls the read address
- **THEN** the answer is 503 with `Retry-After`

### Requirement: New reads are closed by default
A table or function added to the database SHALL NOT be readable or callable with the public key until it is put on the list of what the public key may use. The project's checks SHALL fail when the public key can reach anything that is not on that list.

#### Scenario: Function added without a grant
- **WHEN** a migration adds a function and grants nothing
- **THEN** a caller with the public key cannot run it

#### Scenario: Function opened by mistake
- **WHEN** a migration grants a new function to the anonymous role and the list is not updated
- **THEN** the checks fail and name the function
