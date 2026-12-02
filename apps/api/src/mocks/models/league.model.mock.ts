import {
  MOCK_BLUR_HASHES,
  MOCK_IDS,
  MOCK_LEAGUE_IMAGES,
  MOCK_NAMES,
  MOCK_SLUGS,
  MOCK_SOCIAL_URLS,
} from '../constants.mock';

export const MOCK_LEAGUE = {
  _id: MOCK_IDS.LEAGUE_ID,
  name: MOCK_NAMES.LEAGUE_NAME,
  facebook: MOCK_SOCIAL_URLS.FACEBOOK_TEST,
  instagram: MOCK_SOCIAL_URLS.INSTAGRAM_TEST,
  twitter: MOCK_SOCIAL_URLS.TWITTER_TEST,
  website: MOCK_SOCIAL_URLS.WEBSITE_TEST,
  image: MOCK_LEAGUE_IMAGES.S3_IMAGE,
  imageBlurHash: MOCK_BLUR_HASHES.LEAGUE_BLUR_HASH,
  imageSource: MOCK_LEAGUE_IMAGES.SOURCE_IMAGE,
  founder: ['fnd123', 'fnd456'],
  slug: MOCK_SLUGS.LEAGUE_SLUG,
  createdAt: new Date(),
  updatedAt: new Date(),
  createdBy: MOCK_IDS.USER_ID,
  updatedBy: MOCK_IDS.USER_ID,
};

export const MOCK_LEAGUE_SELECT = {
  _id: MOCK_IDS.LEAGUE_ID,
  name: MOCK_NAMES.LEAGUE_NAME,
  slug: MOCK_SLUGS.LEAGUE_SLUG,
};

export const MOCK_LEAGUE_MODEL = jest.fn().mockImplementation(() => ({
  save: jest.fn().mockResolvedValue(MOCK_LEAGUE),
})) as any;

MOCK_LEAGUE_MODEL.findById = jest.fn();
MOCK_LEAGUE_MODEL.find = jest.fn();
MOCK_LEAGUE_MODEL.findOne = jest.fn();
MOCK_LEAGUE_MODEL.findOneAndUpdate = jest.fn();
MOCK_LEAGUE_MODEL.deleteOne = jest.fn();
MOCK_LEAGUE_MODEL.countDocuments = jest.fn();

MOCK_LEAGUE_MODEL.findById.mockImplementation(() => ({
  select: () => ({ exec: async () => MOCK_LEAGUE }),
}));

MOCK_LEAGUE_MODEL.findOne.mockImplementation(() => ({
  exec: async () => MOCK_LEAGUE,
}));

MOCK_LEAGUE_MODEL.find.mockImplementation(() => ({
  select: () => ({
    collation: () => ({
      sort: () => ({ exec: async () => [MOCK_LEAGUE_SELECT] }),
    }),
  }),
}));

MOCK_LEAGUE_MODEL.deleteOne.mockResolvedValue({ deletedCount: 1 });
MOCK_LEAGUE_MODEL.findOneAndUpdate.mockResolvedValue(MOCK_LEAGUE);
MOCK_LEAGUE_MODEL.countDocuments.mockResolvedValue(10);
