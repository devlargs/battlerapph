# Spec Delta

## ADDED Requirements

### Requirement: Site CSP keeps styles and fonts on the site's origin
The site's CSP SHALL allow stylesheets only from `'self'` (plus inline styles) and fonts only from `'self'` and `data:`; it SHALL NOT list `fonts.googleapis.com` or `fonts.gstatic.com`.

#### Scenario: Font and style sources
- **WHEN** `curl -I` is run against any site page
- **THEN** the `Content-Security-Policy` has `style-src 'self' 'unsafe-inline'` and `font-src 'self' data:` with no Google Fonts host

#### Scenario: Pages render under the tighter policy
- **WHEN** a visitor opens the home, a battle, `/privacy` and the sign-in dialog in a production build
- **THEN** the browser console reports no Content-Security-Policy violations
