const MOCK_FEEDBACK_DATA = {
    _id: 'feedback_123',
    page: 'BATTLE',
    pageId: 'battle_123',
    content: 'Test feedback',
    status: 'PENDING',
    createdBy: 'user_123',
    ipAddress: '127.0.0.1',
    createdAt: new Date(),
    updatedAt: new Date(),
};

export const MOCK_FEEDBACK_SERVICE = {
    create: jest.fn().mockResolvedValue({ success: true }),
    getById: jest.fn().mockResolvedValue(MOCK_FEEDBACK_DATA),
    getByUserId: jest.fn().mockResolvedValue([MOCK_FEEDBACK_DATA]),
    getUserFeedbackWithSlugs: jest.fn().mockResolvedValue({
        data: [MOCK_FEEDBACK_DATA],
        pageInfo: {
            hasNextPage: false,
            hasPreviousPage: false,
            totalCount: 1,
            totalPages: 1,
            currentPage: 1,
        },
    }),
    list: jest.fn().mockResolvedValue({
        edges: [{ node: MOCK_FEEDBACK_DATA }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
    }),
    update: jest.fn().mockResolvedValue(MOCK_FEEDBACK_DATA),
    updateStatus: jest.fn().mockResolvedValue({
        ...MOCK_FEEDBACK_DATA,
        status: 'RESOLVED',
    }),
    delete: jest.fn().mockResolvedValue(true),
    countDocuments: jest.fn().mockResolvedValue(1),
    countByPage: jest.fn().mockResolvedValue(1),
    getSlugByPageAndId: jest.fn().mockResolvedValue('test-slug'),
};

