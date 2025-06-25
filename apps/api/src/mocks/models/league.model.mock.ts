import { MOCK_IDS, MOCK_NAMES, MOCK_SLUGS } from '../constants.mock';

export const MOCK_LEAGUE = {
  _id: MOCK_IDS.LEAGUE_ID,
  name: MOCK_NAMES.LEAGUE_NAME,
  facebook: 'https://facebook.com/testleague',
  instagram: 'https://instagram.com/testleague',
  twitter: 'https://x.com/testleague',
  website: 'https://testleague.com',
  image: 'https://test-bucket.s3.amazonaws.com/league-image.jpg',
  imageBlurHash: 'L5H2EC=PM+yV0g-mq.wG9c010J}I',
  imageSource: 'https://example.com/source-image.jpg',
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
