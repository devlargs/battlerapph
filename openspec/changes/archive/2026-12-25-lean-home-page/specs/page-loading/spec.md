# Spec Delta

## MODIFIED Requirements

### Requirement: Site fonts are served from the site's own origin
The public site SHALL serve every Barlow and Barlow Condensed weight it uses as `woff2` files from its own origin and SHALL NOT request any stylesheet or font from `fonts.googleapis.com` or `fonts.gstatic.com`. The display weight the page headline uses SHALL be preloaded in the document head.

#### Scenario: No third-party font requests
- **WHEN** a visitor opens the home page, a battle page or `/privacy`
- **THEN** the network log has no request to `fonts.googleapis.com` or `fonts.gstatic.com` and the font files come from `/fonts/`

#### Scenario: Headline font is preloaded
- **WHEN** the HTML of any page is fetched
- **THEN** the head has a `<link rel="preload" as="font" type="font/woff2" crossorigin>` for the Barlow Condensed headline weight

#### Scenario: Home page headline
- **WHEN** the HTML of the home page is fetched
- **THEN** the head has such a link for Barlow Condensed 800, the weight of the home headline
