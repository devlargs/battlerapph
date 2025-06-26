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
  - `MOCK_DEV_STATS` - Dev stats data constants for testing
  - `MOCK_COLLECTION_TYPES` - Collection type arrays for dev-stats testing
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

##### `dev-stats.service.mock.ts`

- **Purpose**: DevStatsService mock
- **Exports**: `MOCK_DEV_STATS_SERVICE`
- **Methods**: `getDevStats`
- **Usage**: Service layer testing in dev-stats resolver tests
