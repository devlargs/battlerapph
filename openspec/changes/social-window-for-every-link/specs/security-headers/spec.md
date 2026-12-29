# Spec Delta

## MODIFIED Requirements

### Requirement: Site CSP limits connections, frames and embedding
The site's CSP SHALL set `default-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'` and `frame-ancestors 'none'`; allow connections only to its own origin, the configured Supabase project (https and wss) and Google Analytics; allow frames only from YouTube, Google Maps, Facebook, Instagram, Spotify and the websites the social window can show; allow images from any https source.

#### Scenario: Other sites cannot frame the site
- **WHEN** another origin puts a site page in an iframe
- **THEN** the browser refuses to render it

#### Scenario: Exfiltration by fetch is blocked
- **WHEN** a script on the page calls `fetch` to an origin that is not the site, Supabase or Google Analytics
- **THEN** the browser blocks the request

#### Scenario: Venue map
- **WHEN** a visitor opens a venue page with a map in a production build
- **THEN** the map from `https://www.google.com/maps/embed` loads and the console reports no Content-Security-Policy violations

#### Scenario: Social profile window
- **WHEN** a visitor opens a Facebook, Instagram, Spotify or listed website link in the window on a production build
- **THEN** the page loads and the site's own policy blocks nothing
