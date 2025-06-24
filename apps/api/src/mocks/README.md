# Mocks

This folder contains centralized mock objects and functions for testing purposes, organized by type for better maintainability.

## Structure

```
src/mocks/
├── index.ts                    # Main export file
├── README.md                   # This file
├── common/                     # Common utilities and shared mocks
│   ├── bcrypt.mock.ts          # Bcrypt library mocks
│   └── context.mock.ts         # GraphQL context mocks
├── services/                   # Service layer mocks
│   ├── config.service.mock.ts  # ConfigService mocks
│   ├── s3.service.mock.ts      # S3Service mocks
│   ├── user.service.mock.ts    # UserService mocks
│   └── location.service.mock.ts # LocationService mocks
└── models/                     # Data model mocks
    ├── user.model.mock.ts      # User model and related mocks
    └── location.model.mock.ts  # Location model and related mocks
```

## Usage

### Importing Mocks

```typescript
import {
  MOCK_USER_MODEL,
  MOCK_USER,
  MOCK_LOCATION_MODEL,
  MOCK_LOCATION,
  MOCK_CONFIG_SERVICE,
  MOCK_S3_SERVICE,
  MOCK_USER_SERVICE,
  MOCK_LOCATION_SERVICE,
  MOCK_CONTEXT,
} from '../../mocks';
```

### Available Mocks

#### Common Mocks (`common/`)

##### `bcrypt.mock.ts`

- **Purpose**: Mock for bcrypt library
- **Exports**: `MOCK_BCRYPT`
- **Usage**: Password hashing in user creation

##### `context.mock.ts`

- **Purpose**: GraphQL context mock
- **Exports**: `MOCK_CONTEXT`
- **Usage**: Authentication context in resolver tests

#### Service Mocks (`services/`)

##### `config.service.mock.ts`

- **Purpose**: ConfigService mock
- **Exports**: `MOCK_CONFIG_SERVICE`
- **Usage**: Configuration values in service tests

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

#### Model Mocks (`models/`)

##### `user.model.mock.ts`

- **Purpose**: User model and Mongoose operations
- **Exports**: `MOCK_USER`, `MOCK_USER_MODEL`
- **Usage**: Database operations in user service tests

##### `location.model.mock.ts`

- **Purpose**: Location model and Mongoose operations
- **Exports**: `MOCK_LOCATION`, `MOCK_LOCATION_MODEL`
- **Usage**: Database operations in location service tests

## Naming Convention

All mock variables use **MACRO_CASE** for consistency:

- `MOCK_USER` - Mock user data
- `MOCK_USER_MODEL` - Mock user model
- `MOCK_USER_SERVICE` - Mock user service
- `MOCK_S3_SERVICE` - Mock S3 service
- `MOCK_CONFIG_SERVICE` - Mock config service
- `MOCK_CONTEXT` - Mock GraphQL context

## Best Practices

1. **Organized Structure**: Mocks are organized by type (common, services, models)
2. **Centralized Location**: All mocks reside in `/src/mocks` for consistency
3. **MACRO_CASE Naming**: All variables use MACRO_CASE convention
4. **Default Values**: Provide sensible default return values
5. **Reset Mocks**: Always reset mocks in `beforeEach` hooks
6. **Type Safety**: Use proper TypeScript types for all mocks
7. **Documentation**: Keep this README updated when adding new mocks
8. **Comprehensive Coverage**: Include all service methods in service mocks
9. **DRY Principle**: Extract common data into reusable constants

## Adding New Mocks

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
