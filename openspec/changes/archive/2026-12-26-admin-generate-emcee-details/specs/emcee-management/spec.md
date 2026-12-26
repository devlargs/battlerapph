# emcee-management Delta

## ADDED Requirements

### Requirement: Generate emcee details
The Emcees page SHALL offer a "Generate Details" action on each emcee to superadmins, only in a console running from the local dev server. It SHALL search the web for the emcee's first name, last name, short description, long description, and Facebook, Instagram, Spotify, Twitter/X and YouTube profiles, and SHALL save what it accepts without a further step. The action SHALL be disabled when none of those details is blank.

#### Scenario: Details found
- **WHEN** a superadmin on the local console clicks "Generate Details" on an emcee with only an alias, and a first name and an Instagram profile are found with enough confidence
- **THEN** both are saved, the row shows them, and a message names the details that were filled in

#### Scenario: Admin or hosted console
- **WHEN** the signed-in user is not a superadmin, or the console is a deployed build
- **THEN** the action is not shown, and a deployed build contains no code for it

#### Scenario: Nothing missing
- **WHEN** an emcee has every one of those details
- **THEN** the action is disabled and says why

### Requirement: Generation uses the superadmin's Claude subscription
The search SHALL run through Claude Code on the superadmin's computer with the Haiku model at medium effort, signed in with their own subscription. It SHALL NOT be billed to an API key set on that computer, and SHALL have no access to files, commands or connected accounts.

#### Scenario: API key on the computer
- **WHEN** the dev server's environment contains an Anthropic API key
- **THEN** the search still runs on the subscription

### Requirement: Only confident generated details
A generated detail SHALL be saved only when its confidence is at least 95% and it names a web page as its source. A social link SHALL also be a profile address on that platform, not a post, video, search or share link. Every other detail SHALL stay blank.

#### Scenario: Low confidence
- **WHEN** a Facebook profile is found with 80% confidence and a first name with 97%
- **THEN** only the first name is saved

#### Scenario: Not a profile
- **WHEN** the YouTube result is a link to a video
- **THEN** the YouTube link stays blank

#### Scenario: Not enough results
- **WHEN** no detail reaches 95%
- **THEN** the emcee is not changed and a message says nothing certain was found

### Requirement: Generated details never replace entered ones
Generating SHALL fill only details that are blank or "N/A" at the moment of saving, and SHALL leave the alias, accolades, other aliases, hometown, picture and Complete switch as they are.

#### Scenario: Existing description
- **WHEN** an emcee has a short description and details are generated
- **THEN** the short description stays as it was and only blank details are filled

#### Scenario: Entered meanwhile
- **WHEN** an admin saves a first name for the emcee while its details are being generated
- **THEN** that first name is kept

### Requirement: Generation progress and failures
Emcees SHALL be generated one at a time in the order they were clicked, and the action SHALL show whether an emcee is waiting or being generated, also after visiting another page of the console. A failure SHALL change nothing, SHALL say why, and SHALL not stop the emcees that are waiting.

#### Scenario: Several emcees
- **WHEN** a superadmin clicks the action on emcee A and then emcee B
- **THEN** A shows as generating and B as queued, and B starts when A ends

#### Scenario: Claude is not available
- **WHEN** Claude Code is not installed or not signed in on the computer
- **THEN** the emcee is not changed and a message says what is missing
