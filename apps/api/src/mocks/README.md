# Mocks

This folder contains centralized mock objects and functions for testing purposes, organized by type for better maintainability.

## Structure

```
src/mocks/
├── index.ts                    # Main export file
├── constants.mock.ts           # Centralized mock constants
├── README.md                   # This file
├── common/                     # Common utilities and shared mocks
│   ├── bcrypt.mock.ts          # Bcrypt library mocks
│   ├── context.mock.ts         # GraphQL context mocks
│   ├── image.mock.ts           # Image-related mocks
│   ├── test-files.mock.ts      # File upload mocks
│   └── test-inputs.mock.ts     # Input validation mocks
├── services/                   # Service layer mocks
│   ├── config.service.mock.ts  # ConfigService mocks
│   ├── creator.service.mock.ts # CreatorService mocks
│   ├── s3.service.mock.ts      # S3Service mocks
│   ├── user.service.mock.ts    # UserService mocks
│   └── location.service.mock.ts # LocationService mocks
└── models/                     # Data model mocks
    ├── creator.model.mock.ts   # Creator model and related mocks
    ├── user.model.mock.ts      # User model and related mocks
    └── location.model.mock.ts  # Location model and related mocks
```

## Usage

### Importing Mocks

```typescript
import {
  MOCK_USER_MODEL,
  MOCK_USER,
  MOCK_CREATOR_MODEL,
  MOCK_CREATOR,
  MOCK_LOCATION_MODEL,
  MOCK_LOCATION,
  MOCK_CONFIG_SERVICE,
  MOCK_S3_SERVICE,
  MOCK_USER_SERVICE,
  MOCK_CREATOR_SERVICE,
  MOCK_LOCATION_SERVICE,
  MOCK_CONTEXT,
  MOCK_IMAGE_URLS,
  MOCK_EMAILS,
  MOCK_IDS,
} from '../../mocks';
```

### Available Mocks

#### Constants (`constants.mock.ts`)

- **Purpose**: Centralized mock constants for reusability
- **Exports**:
  - `MOCK_URLS` - Base URL constants
  - `MOCK_IMAGE_URLS` - Image URL constants
  - `MOCK_BLUR_HASHES` - Blur hash constants (including `LEAGUE_BLUR_HASH`)
  - `MOCK_IDS` - ID constants with proper prefixes (usr, cre, loc, etc.)
  - `MOCK_EMAILS` - Email constants
  - `MOCK_PHONES` - Phone number constants
  - `MOCK_GOOGLE_EMBED_URLS` - Google Maps embed URL constants
  - `MOCK_PROVINCES` - Province constants
  - `MOCK_REGIONS` - Region constants
  - `MOCK_NAMES` - Name constants
  - `MOCK_ADDRESSES` - Address constants
  - `MOCK_USERNAMES` - Username constants
  - `MOCK_SLUGS` - Slug constants
  - `MOCK_PASSWORDS` - Password constants
  - `MOCK_ROLES` - Role constants
  - `MOCK_SOCIAL_URLS` - Social media URL constants (Facebook, Instagram, Twitter, Website)
  - `MOCK_LEAGUE_IMAGES` - League-specific image URL constants
- **Usage**: Reusable constants across all mock files to prevent hardcoded values

#### Common Mocks (`common/`)

##### `bcrypt.mock.ts`

- **Purpose**: Mock for bcrypt library
- **Exports**: `MOCK_BCRYPT`
- **Usage**: Password hashing in user creation

##### `context.mock.ts`

- **Purpose**: GraphQL context mock
- **Exports**: `MOCK_CONTEXT`
- **Usage**: Authentication context in resolver tests

##### `image.mock.ts`

- **Purpose**: Image-related mock data
- **Exports**: `MOCK_IMAGE`
- **Usage**: Image data in tests

##### `test-files.mock.ts`

- **Purpose**: File upload mock data
- **Exports**: `MOCK_UPLOAD_FILE`, `MOCK_IMAGE_URL`, `MOCK_S3_IMAGE_URL`, `MOCK_OLD_IMAGE_URL`, `MOCK_NEW_IMAGE_URL`, `MOCK_LOCATION_IMAGE_URL`
- **Usage**: File upload testing

##### `test-inputs.mock.ts`

- **Purpose**: Input validation mock data
- **Exports**: `MOCK_CREATE_USER_INPUT`, `MOCK_UPDATE_USER_INPUT`, `MOCK_CREATE_CREATOR_INPUT`, `MOCK_UPDATE_CREATOR_INPUT`, `MOCK_CREATE_LOCATION_INPUT`, `MOCK_UPDATE_LOCATION_INPUT`, `MOCK_LOCATION_INPUT_WITH_IMAGE_SOURCE`, `MOCK_LOCATION_UPDATE_WITH_IMAGE_SOURCE`, `MOCK_CREATE_LEAGUE_INPUT`, `MOCK_UPDATE_LEAGUE_INPUT`, `MOCK_LEAGUE_FILTER_INPUT`, `MOCK_LEAGUE_INPUT_WITH_IMAGE_SOURCE`, `MOCK_LEAGUE_UPDATE_WITH_IMAGE_SOURCE`, `MOCK_CREATE_EMCEE_INPUT`, `MOCK_UPDATE_EMCEE_INPUT`, `MOCK_EMCEE_FILTER_INPUT`, `MOCK_EMCEE_INPUT_WITH_IMAGE_SOURCE`, `MOCK_EMCEE_UPDATE_WITH_IMAGE_SOURCE`, `MOCK_CREATE_BATTLE_INPUT`, `MOCK_UPDATE_BATTLE_INPUT`, `MOCK_BATTLE_FILTER_INPUT`, `MOCK_CREATE_BATTLE_PROMO_INPUT`
- **Usage**: Input validation testing

#### Service Mocks (`services/`)

##### `config.service.mock.ts`

- **Purpose**: ConfigService mock
- **Exports**: `MOCK_CONFIG_SERVICE`
- **Usage**: Configuration values in service tests

##### `creator.service.mock.ts`

- **Purpose**: CreatorService mock
- **Exports**: `MOCK_CREATOR_SERVICE`
- **Methods**: `create`, `getById`, `delete`, `list`, `update`, `countDocuments`
- **Usage**: Service layer testing in creator resolver tests

##### `emcee.service.mock.ts`

- **Purpose**: EmceeService mock
- **Exports**: `MOCK_EMCEE_SERVICE`
- **Methods**: `create`, `getById`, `delete`, `list`, `update`, `countDocuments`, `getBySlug`
- **Usage**: Service layer testing in emcee resolver tests

##### `s3.service.mock.ts`

- **Purpose**: S3Service mock with comprehensive methods
- **Exports**: `MOCK_S3_SERVICE`
- **Methods**: `ensureBucketExists`, `getImageCount`, `deleteFile`, `uploadFile`, `uploadFileFromUrl`, `transformUpdateInput`
- **Usage**: File operations in service tests

##### `user.service.mock.ts`

- **Purpose**: UserService mock
- **Exports**: `MOCK_USER_SERVICE`
- **Usage**: Service layer testing in resolver tests

##### `location.service.mock.ts`

- **Purpose**: LocationService mock
- **Exports**: `MOCK_LOCATION_SERVICE`
- **Methods**: `create`, `getById`, `getBySlug`, `list`, `update`, `delete`, `countDocuments`
- **Usage**: Service layer testing in location resolver tests

##### `battle.service.mock.ts`

- **Purpose**: BattleService mock
- **Exports**: `MOCK_BATTLE_SERVICE`
- **Methods**: `create`, `getById`, `delete`, `list`, `update`, `updateStatus`, `updateVerse`, `countDocuments`, `emceeHasBattle`, `eventHasBattle`, `getBattlesByEmcee`, `getBattlesByEvent`, `getBattleBySlug`
- **Usage**: Service layer testing in battle resolver tests

##### `league.service.mock.ts`

- **Purpose**: LeagueService mock
- **Exports**: `MOCK_LEAGUE_SERVICE`
- **Methods**: `create`, `getById`, `getAllLeagues`, `delete`, `list`, `update`, `countDocuments`, `getBySlug`
- **Usage**: Service layer testing in league resolver tests

#### Model Mocks (`models/`)

##### `creator.model.mock.ts`

- **Purpose**: Creator model and Mongoose operations
- **Exports**: `MOCK_CREATOR`, `MOCK_CREATOR_MODEL`
- **Usage**: Database operations in creator service tests

##### `emcee.model.mock.ts`

- **Purpose**: Emcee model and Mongoose operations
- **Exports**: `MOCK_EMCEE`, `MOCK_EMCEE_MODEL`
- **Usage**: Database operations in emcee service tests

##### `user.model.mock.ts`

- **Purpose**: User model and Mongoose operations
- **Exports**: `MOCK_USER`, `MOCK_USER_MODEL`
- **Usage**: Database operations in user service tests

##### `location.model.mock.ts`

- **Purpose**: Location model and Mongoose operations
- **Exports**: `MOCK_LOCATION`, `MOCK_LOCATION_MODEL`
- **Usage**: Database operations in location service tests

##### `league.model.mock.ts`

- **Purpose**: League model and Mongoose operations
- **Exports**: `MOCK_LEAGUE`, `MOCK_LEAGUE_SELECT`, `MOCK_LEAGUE_MODEL`
- **Usage**: Database operations in league service tests

##### `battle.model.mock.ts`

- **Purpose**: Battle model and Mongoose operations
- **Exports**: `MOCK_BATTLE`, `MOCK_BATTLE_2`, `MOCK_BATTLE_PROMO`, `MOCK_BATTLE_MODEL`
- **Usage**: Database operations in battle service tests

## Naming Convention

All mock variables use **MACRO_CASE** for consistency:

- `MOCK_USER` - Mock user data
- `MOCK_USER_MODEL` - Mock user model
- `MOCK_USER_SERVICE` - Mock user service
- `MOCK_CREATOR` - Mock creator data
- `MOCK_CREATOR_MODEL` - Mock creator model
- `MOCK_CREATOR_SERVICE` - Mock creator service
- `MOCK_EMCEE` - Mock emcee data
- `MOCK_EMCEE_MODEL` - Mock emcee model
- `MOCK_EMCEE_SERVICE` - Mock emcee service
- `MOCK_S3_SERVICE` - Mock S3 service
- `MOCK_CONFIG_SERVICE` - Mock config service
- `MOCK_CONTEXT` - Mock GraphQL context
- `MOCK_LOCATION` - Mock location data
- `MOCK_LOCATION_MODEL` - Mock location model
- `MOCK_LOCATION_SERVICE` - Mock location service
- `MOCK_LEAGUE` - Mock league data
- `MOCK_LEAGUE_MODEL` - Mock league model
- `MOCK_LEAGUE_SERVICE` - Mock league service

## Best Practices

1. **Organized Structure**: Mocks are organized by type (common, services, models)
2. **Centralized Location**: All mocks reside in `/src/mocks` for consistency
3. **No Hardcoded Values**: Use constants from `constants.mock.ts` instead of hardcoded strings
4. **Consistent Naming**: All mock variables use **MACRO_CASE** for consistency
5. **Reusable Constants**: Social media URLs, image URLs, and blur hashes are centralized
6. **Service Consistency**: All `getBySlug` methods call `.exec()` for consistent behavior

## Recent Updates

- **Added Social Media Constants**: `MOCK_SOCIAL_URLS` for Facebook, Instagram, Twitter, and Website URLs
- **Added League Image Constants**: `MOCK_LEAGUE_IMAGES` for league-specific image URLs
- **Added League Blur Hash**: `MOCK_BLUR_HASHES.LEAGUE_BLUR_HASH` for consistent blur hash values
- **Fixed Service Consistency**: All `getBySlug` methods now call `.exec()` for consistent behavior across services
- **Removed Hardcoded Values**: Replaced hardcoded URLs and hashes with constants in league mocks

## Using Constants

### Importing Constants

```typescript
import {
  MOCK_IMAGE_URLS,
  MOCK_EMAILS,
  MOCK_IDS,
  MOCK_NAMES,
  MOCK_ADDRESSES,
} from '../../mocks';
```

### Example Usage

```typescript
// Instead of hardcoding values
const MOCK_USER = {
  _id: 'user_123',
  emailAddress: 'test@example.com',
  image: 'https://example.com/image.jpg',
};

// Use constants with proper prefixes
const MOCK_USER = {
  _id: MOCK_IDS.USER_ID, // Uses 'usr' prefix
  emailAddress: MOCK_EMAILS.TEST_USER,
  image: MOCK_IMAGE_URLS.EXAMPLE_IMAGE,
};

const MOCK_CREATOR = {
  _id: MOCK_IDS.CREATOR_ID, // Uses 'cre' prefix
  firstName: MOCK_NAMES.JOHN,
  lastName: MOCK_NAMES.DOE,
};
```

### Benefits

- **Consistency**: Same values used across all tests
- **Maintainability**: Change values in one place
- **Readability**: Clear, descriptive constant names
- **Type Safety**: Constants are properly typed with `as const`

## Adding New Mocks

### For Constants

1. Add new constant groups to `src/mocks/constants.mock.ts`
2. Use MACRO_CASE naming for all constants
3. Group related constants together
4. Use `as const` for type safety
5. Update this README with new constant groups

### For Common Utilities

1. Create file: `src/mocks/common/new-utility.mock.ts`
2. Export the mock object/function using MACRO_CASE
3. Add export to `src/mocks/index.ts`
4. Update this README

### For Services

1. Create file: `src/mocks/services/new-service.mock.ts`
2. Export the mock object/function with all service methods using MACRO_CASE
3. Add export to `src/mocks/index.ts`
4. Update this README

### For Models

1. Create file: `src/mocks/models/new-model.mock.ts`
2. Export the mock object/function using MACRO_CASE
3. Add export to `src/mocks/index.ts`
4. Update this README
