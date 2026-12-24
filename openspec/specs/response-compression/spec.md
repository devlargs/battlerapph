# response-compression Specification

## Purpose

Defines how the public site compresses what it sends, so pages, sitemaps and
static assets reach browsers and crawlers as small as the client allows.

## Requirements

### Requirement: Server-rendered text responses are compressed
The public site SHALL compress HTML pages, sitemaps and other text responses (HTML, XML, plain text, JSON, JavaScript, CSS, SVG) of 1 KB or more with Brotli when the request's `Accept-Encoding` accepts `br`, otherwise with gzip when it accepts `gzip`, and SHALL send the matching `Content-Encoding` and `Vary: Accept-Encoding`.

#### Scenario: Browser accepts Brotli and gzip
- **WHEN** a client requests a battle page with `Accept-Encoding: br, gzip`
- **THEN** the response has `content-encoding: br` and `vary` includes `Accept-Encoding`

#### Scenario: Client accepts only gzip
- **WHEN** a client requests `/sitemaps/battles.xml` with `Accept-Encoding: gzip`
- **THEN** the response has `content-encoding: gzip` and decompresses to the full sitemap

#### Scenario: Encoding refused by quality zero
- **WHEN** a client sends `Accept-Encoding: br;q=0, gzip`
- **THEN** the response is gzip

### Requirement: Uncompressed fallback
The public site SHALL send the plain, readable response when the request has no `Accept-Encoding` or accepts neither Brotli nor gzip, and SHALL leave alone responses that are already encoded, have no body, are smaller than 1 KB, or ask for `Cache-Control: no-transform`.

#### Scenario: No Accept-Encoding
- **WHEN** a client requests the home page without an `Accept-Encoding` header
- **THEN** the response has no `content-encoding` and the body is the readable HTML

### Requirement: Cached pages stay compressible
A page served from the site's response cache SHALL be compressed for each request according to that request's `Accept-Encoding`, so one cached page serves every encoding, and its Content-Security-Policy nonce SHALL still match the nonce in the body.

#### Scenario: Cache hit is compressed
- **WHEN** a battle page is requested twice with `Accept-Encoding: br` and the second response has `x-cache: HIT`
- **THEN** the second response also has `content-encoding: br`

#### Scenario: Cache hit for a client without compression
- **WHEN** the same cached battle page is requested without `Accept-Encoding`
- **THEN** the response is uncompressed and its CSP nonce matches every inline script's nonce

### Requirement: Static assets are pre-compressed
The site's built static assets of 1 KB or more SHALL be served as Brotli or gzip copies prepared at build time, chosen from the request's `Accept-Encoding`, with `Vary: Accept-Encoding`.

#### Scenario: Main script requested with Brotli
- **WHEN** a client requests the main script or stylesheet with `Accept-Encoding: br, gzip`
- **THEN** the response has `content-encoding: br`
