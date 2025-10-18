const MOCK_CONTACT_DATA = {
    _id: 'contact_123',
    firstName: 'John',
    lastName: 'Doe',
    emailAddress: 'john@example.com',
    message: 'Test message',
    ipAddress: '127.0.0.1',
    archived: false,
    createdAt: new Date(),
    updatedAt: new Date(),
};

export const MOCK_CONTACT_SERVICE = {
    create: jest.fn().mockResolvedValue(MOCK_CONTACT_DATA),
    getById: jest.fn().mockResolvedValue(MOCK_CONTACT_DATA),
    list: jest.fn().mockResolvedValue({
        edges: [{ node: MOCK_CONTACT_DATA }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
    }),
    archive: jest.fn().mockResolvedValue({
        ...MOCK_CONTACT_DATA,
        archived: true,
    }),
    delete: jest.fn().mockResolvedValue(true),
};

