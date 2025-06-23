export const mockUser = {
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

export const MockUserModel = jest.fn().mockImplementation(() => ({
  save: jest.fn().mockResolvedValue(mockUser),
})) as any;

MockUserModel.findOne = jest.fn();
MockUserModel.findById = jest.fn();
MockUserModel.deleteOne = jest.fn();
MockUserModel.findOneAndUpdate = jest.fn();
MockUserModel.countDocuments = jest.fn();

MockUserModel.findById.mockImplementation(() => ({
  select: () => ({ exec: async () => mockUser }),
}));

MockUserModel.findOne.mockImplementation(() => ({
  select: () => ({ exec: async () => mockUser }),
}));

MockUserModel.deleteOne.mockResolvedValue({ deletedCount: 1 });

MockUserModel.findOneAndUpdate.mockResolvedValue(mockUser);

MockUserModel.countDocuments.mockResolvedValue(10);
