# Spec Delta

## ADDED Requirements

### Requirement: One list of archive reads
The data layer SHALL define once which of its calls are archive reads: reads of public archive data that do not depend on who is asking. The site's read address SHALL serve exactly that list, and every call the data layer makes SHALL be either on the list or a call for the signed-in user's own data.

#### Scenario: New query added
- **WHEN** a query that calls a new database function is added to the data layer without listing the function
- **THEN** the data layer's tests fail and name the function

#### Scenario: Own data is not an archive read
- **WHEN** the list is read
- **THEN** it does not contain the signed-in user's own review or feedback history

### Requirement: Archive reader for the site
The data layer SHALL provide the archive reader that the website's browser code and the mobile app supply: it posts the read's name and arguments to the site's read address at the base address the app gives it, sends the app's visit when it holds one, and returns the result. It SHALL use only the request function the app passes in.

#### Scenario: Browser reads a list
- **WHEN** the website's browser code asks for the battles list
- **THEN** one request goes to the site's read address and none to the database

#### Scenario: App reads a battle
- **WHEN** the app asks for a battle's details
- **THEN** the request goes to the read address on the site address the app was configured with, carrying its visit

### Requirement: Refused reads have one message each
A read the site refuses SHALL reject with the data layer's own error: "Too many requests. Try again in a moment." when the site answers 429, a maintenance message when it answers 503, and otherwise the message in the answer.

#### Scenario: Past a budget
- **WHEN** the site answers an archive read with 429
- **THEN** the call rejects with a data error whose message is "Too many requests. Try again in a moment."

#### Scenario: Database error passed on
- **WHEN** the site answers with an error whose message is "battle not found"
- **THEN** the call rejects with a data error whose message is "battle not found"

## MODIFIED Requirements

### Requirement: Client supplied by the app
The data layer SHALL NOT create a database connection itself. Each app SHALL supply a way to get its Supabase client once at startup, and every call SHALL use the client that getter returns at that moment. An app MAY also supply an archive reader. When it does, every archive read SHALL go through that reader and never through the Supabase client; calls for the signed-in user's own data, writes and sign-in SHALL keep using the Supabase client.

#### Scenario: Website on the server and in the browser
- **WHEN** the website supplies a getter that returns a server client during rendering and a browser client afterwards, and an archive reader in the browser only
- **THEN** an archive read run during rendering uses the server client and the same read run in the browser uses the archive reader

#### Scenario: Not configured
- **WHEN** a query runs before any client was supplied
- **THEN** it fails with a data error saying the data layer is not configured, and no request is sent

#### Scenario: Own data with an archive reader
- **WHEN** an app that supplied an archive reader asks for the signed-in user's own review of a battle
- **THEN** the call uses the Supabase client with the user's session

#### Scenario: Signed-out browsing
- **WHEN** a signed-out visitor moves between archive pages in the browser
- **THEN** the Supabase client is never asked for
