## ADDED Requirements

### Requirement: What a trivia entry holds
A trivia entry SHALL have a title (1–120 characters after trimming), a figure of speech chosen from the Techniques catalog, an example (1–1000 characters after trimming), an explanation (1–4000 characters after trimming), a published flag (off by default) and the date it was first published. It MAY name the battle it comes from, the emcee who said it and the round number. Its slug SHALL come from its title, following the same rules, uniqueness and former-slug redirects as other content.

#### Scenario: Entry without an explanation
- **WHEN** an admin saves an entry with a blank explanation
- **THEN** nothing is saved and the form shows the explanation is required

#### Scenario: Entry linked to a battle
- **WHEN** an admin saves an entry naming a battle and one of its emcees
- **THEN** the entry stores both and its page links to them

#### Scenario: Emcee not in the battle
- **WHEN** an entry names a battle and an emcee who did not take part in it
- **THEN** nothing is saved

### Requirement: Who can read and write trivia
Anyone SHALL be able to read published entries. Draft entries SHALL be readable only by admins. Only admins and superadmins SHALL be able to create, edit, publish and unpublish entries; only superadmins SHALL be able to delete them. Author stamps SHALL follow the usual rules.

#### Scenario: Visitor reads a draft
- **WHEN** a caller with no session requests a draft entry
- **THEN** no row is returned

#### Scenario: Admin deletes an entry
- **WHEN** an admin who is not a superadmin deletes an entry
- **THEN** nothing is deleted

### Requirement: Deleting linked records
Deleting a battle or emcee named by an entry SHALL clear that link and keep the entry. A technique used by any entry SHALL NOT be deletable.

#### Scenario: Battle deleted
- **WHEN** a superadmin deletes a battle that an entry names
- **THEN** the entry remains, without a battle

#### Scenario: Technique in use
- **WHEN** a superadmin deletes a technique that an entry uses
- **THEN** the delete is refused

### Requirement: Publishing
Publishing an entry for the first time SHALL set its published date; unpublishing and republishing SHALL keep that date. An unpublished entry SHALL disappear from the public list, its page SHALL show the not-found page with HTTP 404, and it SHALL leave the sitemap.

#### Scenario: Unpublished entry page
- **WHEN** a visitor opens the address of an entry that was unpublished
- **THEN** the response is 404 with the not-found page

### Requirement: Trivia list page
`/trivia` SHALL list published entries newest published first, 20 per page, each with its title, figure of speech, the start of its example and, when set, the emcee. With no entries the page SHALL say there is no trivia yet. Page numbers and indexing SHALL follow the list page rules.

#### Scenario: No published entries
- **WHEN** a visitor opens `/trivia` before anything is published
- **THEN** the page says there is no trivia yet

### Requirement: Filtering trivia by figure of speech
The trivia list SHALL offer a filter listing only techniques used by published entries. Choosing one SHALL keep it in the address (`?type=<technique slug>`), show only its entries and show the technique's description above the list when it has one. An unknown type SHALL be ignored.

#### Scenario: Filter by metaphor
- **WHEN** a visitor chooses Metaphor in the filter
- **THEN** the address becomes `/trivia?type=metaphor`, only metaphor entries are listed and the Metaphor description is shown

#### Scenario: Unknown filter
- **WHEN** a visitor opens `/trivia?type=does-not-exist`
- **THEN** the page lists all published entries with no filter selected

### Requirement: Trivia entry page
`/trivia/<slug>` (or the entry id) SHALL show the title, the figure of speech (linking to the filtered list), the example set apart as a quote, the explanation with its line breaks kept, the published date and, when set, links to the battle and the emcee and the round number. An entry that does not exist SHALL show the not-found page with HTTP 404.

#### Scenario: Entry with a source battle
- **WHEN** a visitor opens an entry that names a battle, an emcee and round 2
- **THEN** the page shows "Round 2" with links to the battle page and the emcee page

### Requirement: Admin trivia page
The admin console SHALL have a Trivia page listing all entries (drafts included) with title, figure of speech, status and updated date, searchable by title and sortable by title and dates, and a form to create and edit entries. The battle picker SHALL search battles by name; the emcee picker SHALL offer only that battle's emcees once a battle is chosen, and the round SHALL be a positive whole number. Publish and Unpublish SHALL be one action from the list and the form.

#### Scenario: Publishing from the list
- **WHEN** an admin clicks Publish on a draft
- **THEN** the entry is published and appears on `/trivia`
