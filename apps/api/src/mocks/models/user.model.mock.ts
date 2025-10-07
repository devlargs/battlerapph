import { SignedInVia, UserRole } from 'src/types';
import { MOCK_IDS } from '../constants.mock';

export const MOCK_USER = {
  _id: MOCK_IDS.USER_ID,
  emailAddress: 'test@example.com',
  password: 'hashedPassword',
  firstName: 'John',
  lastName: 'Doe',
  role: UserRole.USER,
  username: 'johndoe',
  image: 'https://example.com/image.jpg',
  imageBlurHash: 'data:image/jpeg;base64,test-blur-hash',
  signedInVia: SignedInVia.DEFAULT,
  emailVerified: false,
  ipAddress: '127.0.0.1',
  createdAt: new Date() as any,
  updatedAt: new Date() as any,
  createdBy: null,
  updatedBy: null,
  toObject: jest.fn().mockReturnThis(),
};

export const MOCK_USER_MODEL = jest.fn().mockImplementation(() => ({
  save: jest.fn().mockResolvedValue(MOCK_USER),
})) as any;

MOCK_USER_MODEL.findOne = jest.fn();
MOCK_USER_MODEL.findById = jest.fn();
MOCK_USER_MODEL.deleteOne = jest.fn();
MOCK_USER_MODEL.findOneAndUpdate = jest.fn();
MOCK_USER_MODEL.updateOne = jest.fn();
MOCK_USER_MODEL.countDocuments = jest.fn();

MOCK_USER_MODEL.findById.mockImplementation(() => ({
  select: () => ({ exec: async () => MOCK_USER }),
}));

MOCK_USER_MODEL.findOne.mockImplementation(() => ({
  select: () => ({ exec: async () => MOCK_USER }),
}));

MOCK_USER_MODEL.deleteOne.mockResolvedValue({ deletedCount: 1 });
MOCK_USER_MODEL.findOneAndUpdate.mockResolvedValue(MOCK_USER);
MOCK_USER_MODEL.updateOne.mockResolvedValue({
  acknowledged: true,
  modifiedCount: 1,
});
MOCK_USER_MODEL.countDocuments.mockResolvedValue(10);
