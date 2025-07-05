import {
  MOCK_BLUR_HASHES,
  MOCK_IDS,
  MOCK_IMAGE_URLS,
  MOCK_SLUGS,
} from '../constants.mock';

export const MOCK_REPPIN = {
  _id: MOCK_IDS.REPPIN_ID,
  name: 'FlipTop',
  image: MOCK_IMAGE_URLS.EXAMPLE_IMAGE,
  imageBlurHash: MOCK_BLUR_HASHES.TEST_BLUR_HASH,
  imageSource: MOCK_IMAGE_URLS.EXAMPLE_SOURCE_IMAGE,
  slug: MOCK_SLUGS.FLIPTOP,
  createdAt: new Date('2023-01-01'),
  updatedAt: new Date('2023-01-01'),
  createdBy: MOCK_IDS.USER_ID,
  updatedBy: MOCK_IDS.USER_ID,
};

export const MOCK_REPPIN_MODEL = {
  create: jest.fn(),
  findById: jest.fn(),
  findOne: jest.fn(),
  findOneAndUpdate: jest.fn(),
  find: jest.fn(),
  deleteOne: jest.fn(),
  countDocuments: jest.fn(),
  findByIdAndUpdate: jest.fn(),
};
