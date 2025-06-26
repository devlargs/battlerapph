import { MOCK_IDS, MOCK_NAMES } from '../constants.mock';

export const MOCK_CREATOR = {
  _id: MOCK_IDS.CREATOR_ID,
  firstName: MOCK_NAMES.JOHN,
  lastName: MOCK_NAMES.DOE,
  description: 'A talented creator',
  title: ['Artist', 'Designer'],
  image: 'https://example.com/creator-image.jpg',
  imageBlurHash: 'data:image/jpeg;base64,creator-blur-hash',
  createdAt: new Date(),
  updatedAt: new Date(),
  createdBy: MOCK_IDS.USER_ID,
  updatedBy: null,
};

export const MOCK_CREATOR_MODEL = jest.fn().mockImplementation(() => ({
  save: jest.fn().mockResolvedValue(MOCK_CREATOR),
})) as any;

MOCK_CREATOR_MODEL.findOne = jest.fn();
MOCK_CREATOR_MODEL.findById = jest.fn();
MOCK_CREATOR_MODEL.find = jest.fn();
MOCK_CREATOR_MODEL.deleteOne = jest.fn();
MOCK_CREATOR_MODEL.findOneAndUpdate = jest.fn();
MOCK_CREATOR_MODEL.countDocuments = jest.fn();

MOCK_CREATOR_MODEL.findById.mockImplementation(() => ({
  select: () => ({ exec: async () => MOCK_CREATOR }),
}));

MOCK_CREATOR_MODEL.findOne.mockImplementation(() => ({
  select: () => ({ exec: async () => MOCK_CREATOR }),
}));

MOCK_CREATOR_MODEL.find.mockImplementation(() => ({
  sort: () => ({
    limit: () => Promise.resolve([MOCK_CREATOR]),
  }),
}));

MOCK_CREATOR_MODEL.deleteOne.mockResolvedValue({ deletedCount: 1 });
MOCK_CREATOR_MODEL.findOneAndUpdate.mockResolvedValue(MOCK_CREATOR);
MOCK_CREATOR_MODEL.countDocuments.mockResolvedValue(5);
