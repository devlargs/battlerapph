# security-headers Specification

## Purpose

Defines the HTTP security headers the public site and the admin console send,
so injected scripts cannot run or exfiltrate a session and the apps cannot be
framed by other sites.

## Requirements

### Requirement: Site pages send a nonce-based Content-Security-Policy
Every HTML page the public site serves in production SHALL carry a `Content-Security-Policy` header whose `script-src` allows only `'self'`, a per-render nonce, Google Tag Manager and YouTube, and never `'unsafe-inline'` or `'unsafe-eval'`. Every inline script the site renders SHALL carry that same nonce.

#### Scenario: Page and header share one nonce
- **WHEN** a browser requests any site page
- **THEN** the response has a `Content-Security-Policy` header with `script-src 'self' 'nonce-<value>'` and every inline `<script>` in the HTML has `nonce="<value>"`

#### Scenario: Injected inline script is blocked
- **WHEN** markup without the nonce, such as `<img onerror>` or `<script>` without a nonce, ends up in a page
- **THEN** the browser refuses to run it

#### Scenario: Normal pages raise no violations
- **WHEN** a visitor opens the home, a battle, a battle's watch mode or the sign-in screen
- **THEN** the browser console reports no Content-Security-Policy violations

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

### Requirement: Site responses send transport and sniffing headers
Every response from the public site SHALL send `Strict-Transport-Security: max-age=31536000; includeSubDomains`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY` and a `Permissions-Policy` that disables camera, microphone and geolocation.

#### Scenario: Headers on a page response
- **WHEN** `curl -I` is run against the site's home page
- **THEN** the response lists all five headers with those values

### Requirement: Admin console sends security headers
Every response from the admin console's server SHALL send a `Content-Security-Policy` with `script-src 'self'` plus YouTube, `object-src 'none'`, `base-uri 'self'` and `frame-ancestors 'none'`, along with the same HSTS, `nosniff`, `Referrer-Policy`, `X-Frame-Options` and `Permissions-Policy` headers as the site. Paths the SPA routes on the client SHALL still fall back to `index.html`.

#### Scenario: Headers on the admin
- **WHEN** `curl -I` is run against the admin's home page or a deep link such as `/battles`
- **THEN** the response is the app's `index.html` with all six headers

#### Scenario: Admin works under its policy
- **WHEN** an admin signs in, opens lists, previews a picked image, plays a battle video and saves a pasted image link
- **THEN** the browser console reports no Content-Security-Policy violations

### Requirement: Site CSP keeps styles and fonts on the site's origin
The site's CSP SHALL allow stylesheets only from `'self'` (plus inline styles) and fonts only from `'self'` and `data:`; it SHALL NOT list `fonts.googleapis.com` or `fonts.gstatic.com`.

#### Scenario: Font and style sources
- **WHEN** `curl -I` is run against any site page
- **THEN** the `Content-Security-Policy` has `style-src 'self' 'unsafe-inline'` and `font-src 'self' data:` with no Google Fonts host

#### Scenario: Pages render under the tighter policy
- **WHEN** a visitor opens the home, a battle, `/privacy` and the sign-in dialog in a production build
- **THEN** the browser console reports no Content-Security-Policy violations

### Requirement: Other sites' pictures load without cookies
Every response from the public site SHALL send `Document-Isolation-Policy: isolate-and-credentialless`, so a browser that supports it sends no cookies with the pictures and scripts a page loads from other sites. The YouTube player, the venue map and reCAPTCHA SHALL keep working.

#### Scenario: Home page with third-party cookies present
- **WHEN** a visitor whose Chrome holds YouTube and FlipTop cookies opens the home page
- **THEN** its video thumbnails and emcee portraits are shown, no cookies are sent with them, and Lighthouse reports no third-party cookies and no cookie issues

#### Scenario: Embedded content
- **WHEN** a visitor plays a battle's video, opens a venue page with a map, or opens the contact form
- **THEN** the video plays, the map loads and reCAPTCHA returns a token
