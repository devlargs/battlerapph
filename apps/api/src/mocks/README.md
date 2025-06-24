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
  MockUserModel,
  mockUser,
  MockLocationModel,
  mockLocation,
  mockConfigService,
  mockS3Service,
  mockUserService,
  mockLocationService,
  mockContext,
} from '../../mocks';
```

### Available Mocks

#### Common Mocks (`common/`)

##### `bcrypt.mock.ts`

- **Purpose**: Mock for bcrypt library
- **Exports**: `mockBcrypt`
- **Usage**: Password hashing in user creation

##### `context.mock.ts`

- **Purpose**: GraphQL context mock
- **Exports**: `mockContext`
- **Usage**: Authentication context in resolver tests

#### Service Mocks (`services/`)

##### `config.service.mock.ts`

- **Purpose**: ConfigService mock
- **Exports**: `mockConfigService`
- **Usage**: Configuration values in service tests

##### `s3.service.mock.ts`

- **Purpose**: S3Service mock with comprehensive methods
- **Exports**: `mockS3Service`
- **Methods**: `ensureBucketExists`, `getImageCount`, `deleteFile`, `uploadFile`, `uploadFileFromUrl`, `transformUpdateInput`
- **Usage**: File operations in service tests

##### `user.service.mock.ts`

- **Purpose**: UserService mock
- **Exports**: `mockUserService`
- **Usage**: Service layer testing in resolver tests

##### `location.service.mock.ts`

- **Purpose**: LocationService mock
- **Exports**: `mockLocationService`
- **Methods**: `create`, `getById`, `getBySlug`, `list`, `update`, `delete`, `countDocuments`
- **Usage**: Service layer testing in location resolver tests

#### Model Mocks (`models/`)

##### `user.model.mock.ts`

- **Purpose**: User model and Mongoose operations
- **Exports**: `mockUser`, `MockUserModel`
- **Usage**: Database operations in user service tests

##### `location.model.mock.ts`

- **Purpose**: Location model and Mongoose operations
- **Exports**: `mockLocation`, `MockLocationModel`
- **Usage**: Database operations in location service tests

## Best Practices

1. **Organized Structure**: Mocks are organized by type (common, services, models)
2. **Centralized Location**: All mocks reside in `/src/mocks` for consistency
3. **Default Values**: Provide sensible default return values
4. **Reset Mocks**: Always reset mocks in `beforeEach` hooks
5. **Type Safety**: Use proper TypeScript types for all mocks
6. **Documentation**: Keep this README updated when adding new mocks
7. **Comprehensive Coverage**: Include all service methods in service mocks

## Adding New Mocks

### For Common Utilities

1. Create file: `src/mocks/common/new-utility.mock.ts`
2. Export the mock object/function
3. Add export to `src/mocks/index.ts`
4. Update this README

### For Services

1. Create file: `src/mocks/services/new-service.mock.ts`
2. Export the mock object/function with all service methods
3. Add export to `src/mocks/index.ts`
4. Update this README

### For Models

1. Create file: `src/mocks/models/new-model.mock.ts`
2. Export the mock object/function
3. Add export to `src/mocks/index.ts`
4. Update this README
