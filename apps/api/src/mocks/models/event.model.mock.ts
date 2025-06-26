import {
  MOCK_BLUR_HASHES,
  MOCK_IDS,
  MOCK_IMAGE_URLS,
  MOCK_NAMES,
  MOCK_SLUGS,
} from '../constants.mock';

export const MOCK_EVENT = {
  _id: MOCK_IDS.EVENT_ID,
  name: MOCK_NAMES.EVENT_NAME,
  location: MOCK_IDS.LOCATION_ID,
  league: MOCK_IDS.LEAGUE_ID,
  date: new Date('2024-12-25T10:00:00.000Z'),
  image: MOCK_IMAGE_URLS.EVENT_IMAGE,
  imageBlurHash: MOCK_BLUR_HASHES.EVENT_BLUR_HASH,
  imageSource: MOCK_IMAGE_URLS.EVENT_IMAGE_SOURCE,
  createdBy: MOCK_IDS.USER_ID,
  updatedBy: MOCK_IDS.USER_ID_2,
  slug: MOCK_SLUGS.EVENT_SLUG,
  createdAt: new Date('2024-01-01T00:00:00.000Z'),
  updatedAt: new Date('2024-01-02T00:00:00.000Z'),
};

export const MOCK_EVENT_2 = {
  _id: MOCK_IDS.EVENT_ID_2,
  name: MOCK_NAMES.EVENT_NAME_2,
  location: MOCK_IDS.LOCATION_ID_2,
  league: MOCK_IDS.LEAGUE_ID_2,
  date: new Date('2024-12-26T10:00:00.000Z'),
  image: MOCK_IMAGE_URLS.EVENT_IMAGE_2,
  imageBlurHash: MOCK_BLUR_HASHES.EVENT_BLUR_HASH_2,
  imageSource: MOCK_IMAGE_URLS.EVENT_IMAGE_SOURCE_2,
  createdBy: MOCK_IDS.USER_ID_2,
  updatedBy: null,
  slug: MOCK_SLUGS.EVENT_SLUG_2,
  createdAt: new Date('2024-01-03T00:00:00.000Z'),
  updatedAt: new Date('2024-01-03T00:00:00.000Z'),
};

export const MOCK_EVENT_SELECT = {
  _id: MOCK_IDS.EVENT_ID,
  name: MOCK_NAMES.EVENT_NAME,
};

export const MOCK_EVENT_SELECT_2 = {
  _id: MOCK_IDS.EVENT_ID_2,
  name: MOCK_NAMES.EVENT_NAME_2,
};

export const MOCK_EVENT_MODEL = {
  findById: jest.fn(() => ({
    select: jest.fn(() => ({
      session: jest.fn(() => ({
        exec: jest.fn(),
      })),
      exec: jest.fn(),
    })),
    exec: jest.fn(),
  })),
  findOne: jest.fn(() => ({
    session: jest.fn(() => ({
      exec: jest.fn(),
    })),
    exec: jest.fn(),
  })),
  find: jest.fn(() => ({
    select: jest.fn(() => ({
      collation: jest.fn(() => ({
        sort: jest.fn(() => ({
          exec: jest.fn(),
        })),
      })),
      sort: jest.fn(() => ({
        exec: jest.fn(),
      })),
      exec: jest.fn(),
    })),
    collation: jest.fn(() => ({
      sort: jest.fn(() => ({
        exec: jest.fn(),
      })),
      exec: jest.fn(),
    })),
    sort: jest.fn(() => ({
      skip: jest.fn(() => ({
        limit: jest.fn(() => ({
          collation: jest.fn(() => ({
            exec: jest.fn(),
          })),
          exec: jest.fn(),
        })),
        exec: jest.fn(),
      })),
      exec: jest.fn(),
    })),
    skip: jest.fn(() => ({
      limit: jest.fn(() => ({
        collation: jest.fn(() => ({
          exec: jest.fn(),
        })),
        exec: jest.fn(),
      })),
      exec: jest.fn(),
    })),
    limit: jest.fn(() => ({
      collation: jest.fn(() => ({
        exec: jest.fn(),
      })),
      exec: jest.fn(),
    })),
    exec: jest.fn(),
  })),
  countDocuments: jest.fn(),
  deleteOne: jest.fn(),
  findOneAndUpdate: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  select: jest.fn().mockReturnThis(),
  session: jest.fn().mockReturnThis(),
  exec: jest.fn(),
  sort: jest.fn().mockReturnThis(),
  skip: jest.fn().mockReturnThis(),
  limit: jest.fn().mockReturnThis(),
  collation: jest.fn().mockReturnThis(),
  populate: jest.fn().mockReturnThis(),
};
