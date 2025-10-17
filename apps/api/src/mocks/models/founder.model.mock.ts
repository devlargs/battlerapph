import {
  MOCK_BLUR_HASHES,
  MOCK_IDS,
  MOCK_IMAGE_URLS,
  MOCK_NAMES,
  MOCK_SOCIAL_URLS,
} from '../constants.mock';

export const MOCK_FOUNDER = {
  _id: MOCK_IDS.FOUNDER_ID,
  alias: MOCK_NAMES.FOUNDER_NAME,
  firstName: MOCK_NAMES.JOHN,
  lastName: MOCK_NAMES.DOE,
  image: MOCK_IMAGE_URLS.FOUNDER_IMAGE,
  imageSource: 'https://example.com/founder-source.jpg',
  imageBlurHash: MOCK_BLUR_HASHES.FOUNDER_BLUR_HASH,
  facebook: MOCK_SOCIAL_URLS.FACEBOOK_FOUNDER,
  instagram: MOCK_SOCIAL_URLS.INSTAGRAM_FOUNDER,
  twitter: MOCK_SOCIAL_URLS.TWITTER_FOUNDER,
  website: MOCK_SOCIAL_URLS.WEBSITE_FOUNDER,
  slug: 'john-doe',
  createdAt: new Date(),
  updatedAt: new Date(),
  createdBy: MOCK_IDS.USER_ID,
  updatedBy: MOCK_IDS.USER_ID,
};

export const MOCK_FOUNDER_SELECT = {
  _id: MOCK_IDS.FOUNDER_ID,
  alias: MOCK_NAMES.FOUNDER_NAME,
  slug: 'john-doe',
};

export const MOCK_FOUNDER_MODEL = jest.fn().mockImplementation(() => ({
  save: jest.fn().mockResolvedValue(MOCK_FOUNDER),
})) as any;

MOCK_FOUNDER_MODEL.findById = jest.fn();
MOCK_FOUNDER_MODEL.find = jest.fn();
MOCK_FOUNDER_MODEL.findOneAndUpdate = jest.fn();
MOCK_FOUNDER_MODEL.deleteOne = jest.fn();
MOCK_FOUNDER_MODEL.countDocuments = jest.fn();

MOCK_FOUNDER_MODEL.findById.mockImplementation(() => ({
  select: () => ({ exec: async () => MOCK_FOUNDER }),
}));

MOCK_FOUNDER_MODEL.find.mockImplementation(() => ({
  exec: async () => [MOCK_FOUNDER],
}));

MOCK_FOUNDER_MODEL.deleteOne.mockResolvedValue({ deletedCount: 1 });
MOCK_FOUNDER_MODEL.findOneAndUpdate.mockResolvedValue(MOCK_FOUNDER);
MOCK_FOUNDER_MODEL.countDocuments.mockResolvedValue(10);
