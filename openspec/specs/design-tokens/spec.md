# design-tokens Specification

## Purpose

One shared source for every colour and design value (type, spacing, radii, shadows, motion) so the website and the mobile app look the same and a change is made in one place.

## Requirements

### Requirement: Single source of design values
Every colour, shadow, gradient, font family, type size, line height, letter spacing, spacing step, layout width, radius and motion value used by the website or the mobile app SHALL be written once, in the shared tokens package. Neither app SHALL keep its own copy of a token value.

#### Scenario: Changing a colour
- **WHEN** a maintainer changes the dark-theme accent in the shared package and regenerates
- **THEN** the website and the mobile app both use the new accent, and no file in either app needed editing

### Requirement: Light and dark themes
The package SHALL hold a light and a dark value for every colour and for every theme-dependent effect (shadows, scrims, textures), and both themes SHALL define the same names.

#### Scenario: Matching names
- **WHEN** the light and dark colour sets are compared
- **THEN** they have exactly the same names

### Requirement: Website stylesheet generated from the package
The website's token stylesheet SHALL be generated from the shared values and imported from the package, exposing the same CSS custom properties and theme selectors the website already uses.

#### Scenario: Stale stylesheet
- **WHEN** a token value changes but the stylesheet is not regenerated
- **THEN** the test suite fails and names the out-of-date file

### Requirement: Native-ready tokens for the mobile app
The package SHALL provide the tokens in a form React Native can use without CSS: colours as hex, or `rgba()` when translucent, and sizes as pixel numbers. The mobile app's styling scale (colours, type sizes, spacing, radii) SHALL come from it.

#### Scenario: Same size name, same size
- **WHEN** a screen on the website and in the mobile app both use the `sm` type size
- **THEN** both render 15px text

### Requirement: Platform-neutral package
The tokens package SHALL import nothing from a UI framework, the DOM, Node-only APIs, environment variables or third-party runtime packages, and SHALL need no build step to be imported.

#### Scenario: Imported in React Native
- **WHEN** the mobile app imports the tokens package
- **THEN** the import succeeds with no bundler plugin or build step
