import { MOCK_IDS, MOCK_NAMES, MOCK_SLUGS } from '../constants.mock';

export const MOCK_TECHNIQUE = {
  _id: MOCK_IDS.TECHNIQUE_ID,
  name: MOCK_NAMES.TECHNIQUE_NAME,
  slug: MOCK_SLUGS.TECHNIQUE_SLUG,
  createdAt: new Date() as any,
  updatedAt: new Date() as any,
  createdBy: null,
  updatedBy: null,
};

export const MOCK_TECHNIQUE_MODEL = jest.fn().mockImplementation(() => ({
  save: jest.fn().mockResolvedValue(MOCK_TECHNIQUE),
})) as any;

MOCK_TECHNIQUE_MODEL.findOne = jest.fn();
MOCK_TECHNIQUE_MODEL.findById = jest.fn();
MOCK_TECHNIQUE_MODEL.deleteOne = jest.fn();
MOCK_TECHNIQUE_MODEL.findByIdAndUpdate = jest.fn();
MOCK_TECHNIQUE_MODEL.countDocuments = jest.fn();

MOCK_TECHNIQUE_MODEL.findById.mockImplementation(() => ({
  select: () => ({ exec: async () => MOCK_TECHNIQUE }),
}));

MOCK_TECHNIQUE_MODEL.findOne.mockImplementation(() => ({
  exec: async () => MOCK_TECHNIQUE,
}));

MOCK_TECHNIQUE_MODEL.deleteOne.mockResolvedValue({ deletedCount: 1 });
MOCK_TECHNIQUE_MODEL.findByIdAndUpdate.mockResolvedValue(MOCK_TECHNIQUE);
MOCK_TECHNIQUE_MODEL.countDocuments.mockResolvedValue(10);
