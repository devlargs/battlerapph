# Proposal

## Why

Twitter and Website links still leave the page for a new tab, while Facebook, Instagram, Spotify and most YouTube links open in our window. The owner wants every social link to behave the same.

## What Changes

- Every social link on the website opens our window on a normal click: emcee pages, the emcees list, league pages and founders.
- The websites the archive links to (FlipTop, Uprising Records) are shown live in the window.
- X refuses to be shown inside other sites, so its window names the profile and has one button to open it. The same goes for any other link that has no embedded view. This replaces the rule that such links go straight to a new tab.
- The script that turns YouTube handles into addresses the window can play also covers league and founder websites, because Motus' website is a YouTube channel.
- In the mobile app, an emcee's social links open in a browser inside the app instead of leaving it.

Out of scope: the admin console, and links that are not social profiles (Ko-fi, maps, line references).

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `social-links`: every link opens the window, websites included; the mobile app gets an in-app browser
- `security-headers`: frames are also allowed from the listed websites

## Impact

- `apps/web`: `social-embed.ts`, `SocialLink`, `SocialWindow`, `OfficialLinks`, `security-headers.ts`, privacy text
- `apps/mobile`: new `InAppBrowser` on the already installed `react-native-webview`
- `tools`: `backfill:youtube-channels`; one stored league website changes
- No new dependency, environment variable or migration
