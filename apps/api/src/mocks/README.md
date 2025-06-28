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
├── models/                     # Data model mocks
│   ├── creator.model.mock.ts   # Creator model and related mocks
│   ├── user.model.mock.ts      # User model and related mocks
│   └── location.model.mock.ts  # Location model and related mocks
└── utils/                      # Utility function mocks
    └── youtubeToMp3Download.mock.ts # YouTube to MP3 download utility mock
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

- **Purpose**: Mock for bcrypt library with synchronized jest functions
- **Exports**: `MOCK_BCRYPT`
- **Features**:
  - Handles both default and named exports properly
  - Uses synchronized jest.fn() instances to ensure test expectations work correctly
  - Provides `compare` and `hash` functions for password operations
- **Usage**: Password hashing and comparison in authentication tests
- **Recent Updates**: Fixed mock synchronization to resolve test failures where bcrypt.compare wasn't properly mocked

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

##### `auth.mock.ts`

- **Purpose**: Authentication-related mock data
- **Exports**:
  - `MOCK_LOGIN_USER_INPUT` - Valid login input with email and password
  - `MOCK_AUTH_RESPONSE` - Mock authentication response with JWT token
  - `MOCK_JWT_PAYLOAD` - Mock JWT payload structure
  - `MOCK_INVALID_LOGIN_INPUT` - Invalid login credentials for error testing
  - `MOCK_JWT_CONFIG` - JWT configuration constants (secret key, environment)
- **Usage**: Authentication flow testing

##### `test-inputs.mock.ts`

- **Purpose**: Input validation mock data
- **Exports**: `MOCK_CREATE_USER_INPUT`, `MOCK_UPDATE_USER_INPUT`, `MOCK_CREATE_CREATOR_INPUT`, `MOCK_UPDATE_CREATOR_INPUT`, `MOCK_CREATE_LOCATION_INPUT`, `MOCK_UPDATE_LOCATION_INPUT`, `MOCK_LOCATION_INPUT_WITH_IMAGE_SOURCE`, `MOCK_LOCATION_UPDATE_WITH_IMAGE_SOURCE`, `MOCK_CREATE_LEAGUE_INPUT`, `MOCK_UPDATE_LEAGUE_INPUT`, `MOCK_LEAGUE_FILTER_INPUT`, `MOCK_LEAGUE_INPUT_WITH_IMAGE_SOURCE`, `MOCK_LEAGUE_UPDATE_WITH_IMAGE_SOURCE`, `MOCK_CREATE_EMCEE_INPUT`, `MOCK_UPDATE_EMCEE_INPUT`, `MOCK_EMCEE_FILTER_INPUT`, `MOCK_EMCEE_INPUT_WITH_IMAGE_SOURCE`, `MOCK_EMCEE_UPDATE_WITH_IMAGE_SOURCE`, `MOCK_CREATE_BATTLE_INPUT`, `MOCK_UPDATE_BATTLE_INPUT`, `MOCK_BATTLE_FILTER_INPUT`, `MOCK_CREATE_BATTLE_PROMO_INPUT`, `MOCK_CREATE_BATTLE_RECORD_INPUT`, `MOCK_CREATE_BATTLE_RECORD_INPUT_2`, `MOCK_CREATE_BATTLE_RECORD_INPUTS`, `MOCK_UPDATE_BATTLE_RECORD_INPUT`
- **Usage**: Input validation testing

##### `battle-record-stats.mock.ts`

- **Purpose**: Battle record statistics mock data for testing
- **Exports**:
  - `MOCK_EMPTY_BATTLE_STATS` - Empty battle statistics (0 wins, 0 losses, etc.)
  - `MOCK_EMPTY_TYPE_STATS` - Empty type statistics for all battle types
  - `MOCK_WINNING_BATTLE_STATS` - Winning battle statistics (2 wins, 0 losses, 100% win rate)
  - `MOCK_MIXED_BATTLE_STATS` - Mixed battle statistics (2 wins, 1 loss, 67% win rate)
  - `MOCK_LOSING_BATTLE_STATS` - Losing battle statistics (0 wins, 1 loss, 0% win rate)
  - `MOCK_ONE_VS_ONE_WINNING_STATS` - One vs one winning statistics
  - `MOCK_TWO_VS_TWO_LOSING_STATS` - Two vs two losing statistics
  - `MOCK_LEAGUE_STATS` - League statistics with mixed results
  - `MOCK_LEAGUE_STATS_WINNING_ONLY` - League statistics with only wins
  - `MOCK_EMCEE_STATS` - Complete emcee statistics (overall, byLeague, byType)
  - `MOCK_EMCEE_LEAGUE_STATS` - Emcee league statistics (overall, byType)
  - `MOCK_EMCEE_TYPE_STATS` - Emcee type statistics (overall, byLeague)
  - `MOCK_EMPTY_EMCEE_STATS` - Empty emcee statistics
  - `MOCK_EMPTY_EMCEE_LEAGUE_STATS` - Empty emcee league statistics
  - `MOCK_EMPTY_EMCEE_TYPE_STATS` - Empty emcee type statistics
- **Usage**: Battle record statistics testing, eliminating redundancy across test files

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

##### `auth.service.mock.ts`

- **Purpose**: AuthService mock
- **Exports**: `MOCK_AUTH_SERVICE`
- **Methods**: `validateUser`, `login`
- **Usage**: Authentication service testing in auth resolver tests

##### `battle-record.service.mock.ts`

- **Purpose**: BattleRecordService mock
- **Exports**: `MOCK_BATTLE_RECORD_SERVICE`
- **Methods**: `create`, `createMany`, `deleteByBattleId`, `emceeStats`, `emceeLeagueStats`, `emceeTypeStats`
- **Usage**: Service layer testing in battle record resolver tests

#### Model Mocks (`models/`)

##### `creator.model.mock.ts`

- **Purpose**: Creator model and related mocks
- **Exports**: `MOCK_CREATOR`, `MOCK_CREATOR_2`, `MOCK_CREATOR_MODEL`
- **Usage**: Creator model testing

##### `user.model.mock.ts`

- **Purpose**: User model and related mocks
- **Exports**: `MOCK_USER`, `MOCK_USER_2`, `MOCK_USER_MODEL`
- **Usage**: User model testing

##### `location.model.mock.ts`

- **Purpose**: Location model and related mocks
- **Exports**: `MOCK_LOCATION`, `MOCK_LOCATION_2`, `MOCK_LOCATION_MODEL`
- **Usage**: Location model testing

##### `battle-record.model.mock.ts`

- **Purpose**: BattleRecord model and related mocks
- **Exports**: `MOCK_BATTLE_RECORD`, `MOCK_BATTLE_RECORD_2`, `MOCK_BATTLE_RECORD_3`, `MOCK_BATTLE_RECORD_MODEL`
- **Usage**: Battle record model testing

#### External Libraries Mocks

##### `largs-utils` mock

- **Purpose**: Mocks for the largs-utils library utilities
- **Features**: Provides mock implementations of utilities like `generateSlug`
- **Usage**: Used in utility tests like `createUniqueDocument` to transform strings into URL-friendly slugs

##### `blurhash` and `canvas` mocks

- **Purpose**: Mocks for the blurhash and canvas libraries
- **Usage**: Used in generateHashBlur utility tests
- **Features**:
  - Mocks `encode` and `decode` functions from blurhash
  - Mocks `createCanvas` and `loadImage` functions from canvas
  - Provides realistic return values for image processing operations
  - Simulates canvas context operations for image manipulation

#### Tests Organized by Modules

##### Validators Tests

- **Purpose**: Test validation functions for URLs of popular websites
- **Test Files**:
  - `src/validators/__tests__/validateFacebookUrl.spec.ts` - Tests for Facebook URL validation
  - `src/validators/__tests__/validateInstagramUrl.spec.ts` - Tests for Instagram URL validation
  - `src/validators/__tests__/validateWebsiteUrl.spec.ts` - Tests for general website URL validation
  - `src/validators/__tests__/validateXUrl.spec.ts` - Tests for X (Twitter) URL validation
- **Testing Approach**:
  - Tests valid URLs with different protocols (http/https)
  - Tests URLs with different subdomains
  - Tests rejection of invalid domains/protocols
  - Tests rejection of malformed URLs
  - Mocks external utilities as needed (`isValidHttpUrl` from largs-utils)

## Utility Tests

### `createUniqueDocument.spec.ts`

- **Purpose**: Tests the document creation utility that ensures uniqueness in MongoDB collections
- **Coverage**:
  - Document creation when no duplicates exist
  - Error handling when duplicates are found
  - Cleanup callback execution during errors
- **Mocks Used**:
  - `largs-utils` for slug generation
  - Mongoose Model and Query types
- **Key Features Tested**:
  - Unique document creation with slug generation
  - Proper error handling with ResourceCreationError
  - Cleanup callback execution

#### Utility Mocks (`utils/`)

##### `youtubeToMp3Download.mock.ts`

- **Purpose**: Mock for YouTube to MP3 download utility function
- **Exports**: `youtubeToMp3Download` - Jest mock function that resolves to a mock audio file path
- **Usage**: Testing functions that use the YouTube to MP3 download functionality without actually downloading files
- **Features**: Returns a consistent mock path `/mock/audio/path.mp3` for predictable test behavior
