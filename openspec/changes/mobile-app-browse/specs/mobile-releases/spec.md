# Spec Delta

## Purpose

Defines how mobile app builds are versioned, built, sent to TestFlight and Google Play testing, promoted to the stores, and who or what may trigger each step.

## ADDED Requirements

### Requirement: Versioned from the changelog
The app SHALL be released like the other parts of the repository: a push to `main` touching `apps/mobile` with an `## [Unreleased]` entry in `apps/mobile/CHANGELOG.md` SHALL tag `app-v<x.y.z>` and move the notes under that version. Without an entry, no tag SHALL be made.

#### Scenario: Release notes present
- **WHEN** a push to `main` changes `apps/mobile` and its changelog has an `[Unreleased]` entry
- **THEN** a tag `app-v<next version>` is created and the notes move under that version

### Requirement: Every tag reaches testers
Each `app-v*` tag SHALL build the iOS and Android apps on the maintainer's Mac and upload them to TestFlight and the Google Play internal testing track, with that version and a build number higher than any before. The "What's new" text SHALL come from that version's changelog notes.

#### Scenario: New tag
- **WHEN** `app-v1.2.0` is tagged
- **THEN** version 1.2.0 appears in TestFlight and in Play internal testing with that version's notes

#### Scenario: Mac asleep
- **WHEN** a tag is pushed while the Mac is offline
- **THEN** the build waits and runs when the Mac comes back within 24 hours

### Requirement: One-click promotion of a tested build
A manual "promote" run, given a version, SHALL submit that version's already-uploaded iOS build for App Store review with release on approval, and SHALL promote that version's Android build from internal testing to production. It SHALL NOT rebuild the app.

#### Scenario: Promoting 1.2.0
- **WHEN** the maintainer runs promote for 1.2.0
- **THEN** the same 1.2.0 builds testers used are submitted to App Store review and Play production

#### Scenario: Unknown version
- **WHEN** promote is run for a version that was never uploaded
- **THEN** it fails without submitting anything

### Requirement: Only trusted triggers run on the Mac
Jobs that run on the maintainer's Mac SHALL start only from `app-v*` tags or a manual run by someone with write access, never from pull requests or forks. Signing keys and store credentials SHALL be read from GitHub secrets and SHALL NOT be committed.

#### Scenario: Pull request from a fork
- **WHEN** someone opens a pull request that changes `apps/mobile`
- **THEN** no job runs on the Mac

### Requirement: Failures are reported
A failed build, upload or promotion SHALL fail its workflow run, and a failure on `main` or a tag SHALL open a `ci-failure` issue like the other release workflows.

#### Scenario: TestFlight upload rejected
- **WHEN** Apple rejects an upload
- **THEN** the run fails and a `ci-failure` issue is opened
