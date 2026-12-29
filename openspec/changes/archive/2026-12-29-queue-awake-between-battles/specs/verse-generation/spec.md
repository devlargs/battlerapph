## MODIFIED Requirements

### Requirement: Computer stays awake
On macOS, the computer SHALL NOT go to sleep from inactivity while a battle is being transcribed, between two battles of the queue, or while the queue waits out a YouTube block. The display MAY turn off or show a screensaver, which SHALL NOT stop the queue. The computer SHALL be able to sleep again once nothing is being transcribed: 2 minutes after the last transcription, or at the latest 65 minutes after the last refused download.

#### Scenario: Left alone
- **WHEN** a superadmin leaves a Mac untouched with battles in the queue
- **THEN** it does not idle-sleep before the queue is done, also when YouTube blocks downloads in between

#### Scenario: Display off between two battles
- **WHEN** a battle finishes while the display is off and another one is waiting
- **THEN** the computer stays awake and the next battle starts

#### Scenario: Queue is done
- **WHEN** the last battle finished 2 minutes ago and nothing else was started
- **THEN** the computer can idle-sleep again
