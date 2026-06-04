import {
  MOCK_BLUR_HASHES,
  MOCK_IDS,
  MOCK_IMAGE_URLS,
  MOCK_NAMES,
  MOCK_SLUGS,
} from '../constants.mock';

export const MOCK_EMCEE = {
  _id: MOCK_IDS.EMCEE_ID,
  accolades: ['Champion', 'MVP'],
  alias: MOCK_NAMES.EMCEE_ALIAS,
  image: MOCK_IMAGE_URLS.EXAMPLE_IMAGE,
  imageBlurHash: MOCK_BLUR_HASHES.TEST_BLUR_HASH,
  imageSource: MOCK_IMAGE_URLS.EXAMPLE_SOURCE_IMAGE,
  firstName: MOCK_NAMES.JOHN,
  lastName: MOCK_NAMES.DOE,
  longDescription: 'A legendary battle rapper with incredible skills',
  otherAliases: ['The Legend', 'MC Master'],
  shortDescription: 'Legendary battle rapper',
  slug: MOCK_SLUGS.EMCEE_SLUG,
  hometown: [
    {
      city: 'Manila',
      province: 'Metro Manila',
      region: 'NCR',
    },
    {
      city: 'Cebu City',
      province: 'Cebu',
      region: 'VII',
    },
  ],
  createdAt: new Date(),
  updatedAt: new Date(),
  createdBy: MOCK_IDS.USER_ID,
  updatedBy: null,
  wins: 15,
  losses: 5,
  winRate: 75.0,
  isComplete: false,
};

export const MOCK_EMCEE_MODEL = jest.fn().mockImplementation(() => ({
  save: jest.fn().mockResolvedValue(MOCK_EMCEE),
})) as any;

MOCK_EMCEE_MODEL.findOne = jest.fn();
MOCK_EMCEE_MODEL.findById = jest.fn();
MOCK_EMCEE_MODEL.find = jest.fn();
MOCK_EMCEE_MODEL.deleteOne = jest.fn();
MOCK_EMCEE_MODEL.findByIdAndUpdate = jest.fn();
MOCK_EMCEE_MODEL.countDocuments = jest.fn();

MOCK_EMCEE_MODEL.findById.mockImplementation(
  (id: string, select?: string[]) => ({
    select: () => ({
      exec: async () => {
        if (select && select.length > 0) {
          return {
            ...MOCK_EMCEE,
            ...select.reduce(
              (acc, field) => ({ ...acc, [field]: MOCK_EMCEE[field] }),
              {},
            ),
          };
        }
        return MOCK_EMCEE;
      },
    }),
  }),
);

MOCK_EMCEE_MODEL.findOne.mockImplementation(() => ({
  select: () => ({ exec: async () => MOCK_EMCEE }),
}));

MOCK_EMCEE_MODEL.find.mockImplementation(() => ({
  sort: () => ({
    skip: () => ({
      limit: () => ({
        collation: () => ({
          exec: () => Promise.resolve([MOCK_EMCEE]),
        }),
      }),
    }),
  }),
}));

MOCK_EMCEE_MODEL.deleteOne.mockResolvedValue({ deletedCount: 1 });
MOCK_EMCEE_MODEL.findByIdAndUpdate.mockResolvedValue(MOCK_EMCEE);
MOCK_EMCEE_MODEL.countDocuments.mockResolvedValue(5);
