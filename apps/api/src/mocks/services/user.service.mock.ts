const MOCK_USER_DATA = {
  _id: 'user_123',
  emailAddress: 'test@example.com',
  password: 'hashedPassword',
  firstName: 'John',
  lastName: 'Doe',
  role: 'user',
  username: 'johndoe',
  image: 'https://example.com/image.jpg',
  createdAt: new Date(),
  updatedAt: new Date(),
  createdBy: null,
  updatedBy: null,
};

const MOCK_USER_CONNECTION = {
  edges: [{ node: MOCK_USER_DATA }],
  pageInfo: { hasNextPage: false, hasPreviousPage: false },
  totalCount: 1,
};

export const MOCK_USER_SERVICE = {
  create: jest.fn().mockResolvedValue(MOCK_USER_DATA),
  getById: jest.fn().mockResolvedValue(MOCK_USER_DATA),
  getByEmail: jest.fn().mockResolvedValue(MOCK_USER_DATA),
  getByUsername: jest.fn().mockResolvedValue(MOCK_USER_DATA),
  list: jest.fn().mockResolvedValue(MOCK_USER_CONNECTION),
  update: jest.fn().mockResolvedValue({
    ...MOCK_USER_DATA,
    firstName: 'Jane',
    lastName: 'Smith',
    emailAddress: 'jane@example.com',
    updatedBy: 'user_456',
  }),
  updateUserInformation: jest.fn().mockResolvedValue({
    ...MOCK_USER_DATA,
    firstName: 'Jane',
    lastName: 'Smith',
    emailAddress: 'jane@example.com',
    username: 'janesmith',
  }),
  changePassword: jest.fn().mockResolvedValue(undefined),
  delete: jest.fn().mockResolvedValue(true),
  createSelfRegisteredUser: jest.fn().mockResolvedValue(MOCK_USER_DATA),
  createFromAuthProvider: jest.fn().mockResolvedValue(MOCK_USER_DATA),
};
