# shared-data Specification

## Purpose
Defines the platform-neutral data layer shared by the Battle Rap PH website and mobile app: the queries, mappings and annotation rules they both use, and how each client supplies its database connection.

## Requirements

### Requirement: Platform-neutral data layer
The shared data layer SHALL run unchanged in a browser, during server rendering and in React Native. It SHALL use no UI component, DOM, Node-only API or environment variable. Its only runtime dependencies SHALL be the Supabase client library, TanStack Query (as a peer) and `@battlerapph/utils`.

#### Scenario: Imported in React Native
- **WHEN** a client with no DOM and no environment variables imports the data layer
- **THEN** the import succeeds

### Requirement: Client supplied by the app
The data layer SHALL NOT create a database connection itself. Each app SHALL supply a way to get its Supabase client once at startup, and every call SHALL use the client that getter returns at that moment.

#### Scenario: Website on the server and in the browser
- **WHEN** the website supplies a getter that returns a server client during rendering and a browser client afterwards
- **THEN** a query run during rendering uses the server client and the same query run in the browser uses the browser client

#### Scenario: Not configured
- **WHEN** a query runs before any client was supplied
- **THEN** it fails with a data error saying the data layer is not configured, and no request is sent

### Requirement: One copy of the public data calls
The website's queries, row mappers, query keys, lyric mapping and annotation rules SHALL exist only in the shared data layer, and the website SHALL use them from there. Website-only pieces (client creation, server-rendering prefetch, sitemap queries, mapping rows to the website's own view model) SHALL stay in the website.

#### Scenario: Website behaviour unchanged
- **WHEN** the website's pages are loaded after the move
- **THEN** each page shows the same data, with the same caching keys, as before the move

### Requirement: Errors keep one shape
Every failed call SHALL reject with the data layer's own error type carrying the server's message, so each app can show it the same way.

#### Scenario: RPC error
- **WHEN** a database function returns an error with message "battle not found"
- **THEN** the call rejects with a data error whose message is "battle not found"

### Requirement: Shared annotation rules
Whether a user may edit or delete an annotation, how a phrase becomes a span in a line, and which message a refused save shows SHALL come from the data layer, so the website and the app agree.

#### Scenario: Same answer in both apps
- **WHEN** the website and the app ask whether a non-admin may edit another user's annotation
- **THEN** both get "no"
