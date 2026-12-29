## ADDED Requirements

### Requirement: Link preview address
A page's link preview address SHALL be the page's own address on the configured site URL. It SHALL equal the canonical address on every page whose canonical address is its own; a page that names another page as canonical SHALL still give link previews its own address, so a shared link previews the page that was shared.

#### Scenario: Watch page preview
- **WHEN** a link preview reads `/battles/plazma-vs-hallucinate/watch`
- **THEN** its preview address is `/battles/plazma-vs-hallucinate/watch`, its preview title is the watch page's title, and its canonical address stays `/battles/plazma-vs-hallucinate`

#### Scenario: Battle page preview
- **WHEN** a link preview reads `/battles/plazma-vs-hallucinate`
- **THEN** its preview address and canonical address are both `/battles/plazma-vs-hallucinate`

### Requirement: Fallback link preview
A page that sets no preview tags of its own, such as an account page or a page that answers "not found", SHALL still carry a preview title (its own title), a description, and the site's default image with width 1200 and height 630.

#### Scenario: Account page shared
- **WHEN** a link preview reads `/account/settings`
- **THEN** it finds the preview title "Settings | Battle Rap PH", the site description and the default image with its size

#### Scenario: Not-found page shared
- **WHEN** a link preview reads an address that answers "not found"
- **THEN** it finds the preview title "Not found | Battle Rap PH" and the default image
