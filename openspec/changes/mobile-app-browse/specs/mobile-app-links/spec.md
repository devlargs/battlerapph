# Spec Delta

## Purpose

Defines which Battle Rap PH website addresses open the mobile app, what screen they open, and what happens when the app is not installed.

## ADDED Requirements

### Requirement: Website links open the app
When the app is installed, opening a `battlerapph.com` link to `/`, `/battles`, `/battles/<id or slug>`, `/battles/<id or slug>/watch`, `/emcees`, `/emcees/<id or slug>`, `/events`, `/events/<id or slug>`, `/locations`, `/locations/<id or slug>` or `/stats` SHALL open the matching app screen, keeping `t`, `q`, `sort` and `league` where the screen supports them.

#### Scenario: Battle link from a chat
- **WHEN** a user with the app installed taps `https://battlerapph.com/battles/<slug>?t=60` in a chat app
- **THEN** the app opens the battle screen with the video starting at 1:00

#### Scenario: Events filtered by league
- **WHEN** a user with the app opens `https://battlerapph.com/events?league=<league id>`
- **THEN** the app's event list opens filtered by that league

### Requirement: Website without the app
When the app is not installed, the same links SHALL open the website as they do today.

#### Scenario: No app
- **WHEN** a user without the app taps a battle link
- **THEN** the battle page opens in the browser

### Requirement: Other paths stay on the website
Links to `/account`, `/maintenance`, `/privacy`, `/terms`, sitemaps and any path not listed above SHALL NOT open the app.

#### Scenario: Privacy link
- **WHEN** a user with the app taps `https://battlerapph.com/privacy`
- **THEN** the page opens in the browser, not in the app

### Requirement: Unknown records in a link
A link to a battle, emcee, event or venue that does not exist SHALL open the app's "Page not found" screen.

#### Scenario: Old link to a removed emcee
- **WHEN** a user opens an app link to an emcee that was deleted
- **THEN** the app shows "Page not found" with a way back to Home

### Requirement: Association files
The website SHALL serve `/.well-known/apple-app-site-association` and `/.well-known/assetlinks.json` as JSON, without redirects, listing the app and the paths above.

#### Scenario: Fetching the Apple file
- **WHEN** a client requests `https://battlerapph.com/.well-known/apple-app-site-association`
- **THEN** it receives a 200 JSON response naming the app and its paths, with no redirect
