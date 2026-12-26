# Spec Delta

## ADDED Requirements

### Requirement: Other sites' pictures load without cookies
Every response from the public site SHALL send `Document-Isolation-Policy: isolate-and-credentialless`, so a browser that supports it sends no cookies with the pictures and scripts a page loads from other sites. The YouTube player, the venue map and reCAPTCHA SHALL keep working.

#### Scenario: Home page with third-party cookies present
- **WHEN** a visitor whose Chrome holds YouTube and FlipTop cookies opens the home page
- **THEN** its video thumbnails and emcee portraits are shown, no cookies are sent with them, and Lighthouse reports no third-party cookies and no cookie issues

#### Scenario: Embedded content
- **WHEN** a visitor plays a battle's video, opens a venue page with a map, or opens the contact form
- **THEN** the video plays, the map loads and reCAPTCHA returns a token
