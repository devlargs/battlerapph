import { MOCK_IDS, MOCK_NAMES, MOCK_SLUGS } from '../constants.mock';

const MOCK_TECHNIQUE_DATA = {
  _id: MOCK_IDS.TECHNIQUE_ID,
  name: MOCK_NAMES.TECHNIQUE_NAME,
  slug: MOCK_SLUGS.TECHNIQUE_SLUG,
  createdAt: new Date(),
  updatedAt: new Date(),
  createdBy: null,
  updatedBy: null,
};

const MOCK_TECHNIQUE_CONNECTION = {
  edges: [{ node: MOCK_TECHNIQUE_DATA }],
  pageInfo: { hasNextPage: false, hasPreviousPage: false },
  totalCount: 1,
};

export const MOCK_TECHNIQUE_SERVICE = {
  create: jest.fn().mockResolvedValue(MOCK_TECHNIQUE_DATA),
  getById: jest.fn().mockResolvedValue(MOCK_TECHNIQUE_DATA),
  getBySlug: jest.fn().mockResolvedValue(MOCK_TECHNIQUE_DATA),
  getByIds: jest.fn().mockResolvedValue([MOCK_TECHNIQUE_DATA]),
  list: jest.fn().mockResolvedValue(MOCK_TECHNIQUE_CONNECTION),
  update: jest.fn().mockResolvedValue({
    ...MOCK_TECHNIQUE_DATA,
    name: MOCK_NAMES.TECHNIQUE_NAME_2,
    slug: MOCK_SLUGS.TECHNIQUE_SLUG_2,
    updatedBy: MOCK_IDS.USER_ID_2,
  }),
  delete: jest.fn().mockResolvedValue(true),
  countDocuments: jest.fn().mockResolvedValue(10),
};
