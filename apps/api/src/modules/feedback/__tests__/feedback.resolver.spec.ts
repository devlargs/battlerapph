import { Test, TestingModule } from '@nestjs/testing';
import { FeedbackPage, FeedbackStatus } from '../feedback.model';
import { FeedbackResolver } from '../feedback.resolver';
import { FeedbackService } from '../feedback.service';

describe('FeedbackResolver', () => {
    let resolver: FeedbackResolver;
    let feedbackService: FeedbackService;

    const mockFeedbackService = {
        create: jest.fn(),
        getById: jest.fn(),
        list: jest.fn(),
        delete: jest.fn(),
        update: jest.fn(),
        updateStatus: jest.fn(),
        countDocuments: jest.fn(),
        countByPage: jest.fn(),
        getSlugByPageAndId: jest.fn(),
    };

    const mockContext = {
        req: {
            user: {
                id: 'user123',
                email: 'test@example.com',
            },
        },
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                FeedbackResolver,
                {
                    provide: FeedbackService,
                    useValue: mockFeedbackService,
                },
            ],
        }).compile();

        resolver = module.get<FeedbackResolver>(FeedbackResolver);
        feedbackService = module.get<FeedbackService>(FeedbackService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(resolver).toBeDefined();
    });

    describe('createFeedback', () => {
        it('should create feedback successfully', async () => {
            const input = {
                page: FeedbackPage.BATTLE,
                pageId: 'battle123',
                content: 'Great battle!',
                captchaToken: 'valid-token',
            };
            const ipAddress = '192.168.1.1';

            mockFeedbackService.create.mockResolvedValue({ success: true });

            const result = await resolver.createFeedback(input, ipAddress);

            expect(feedbackService.create).toHaveBeenCalledWith(input, ipAddress);
            expect(result).toEqual({ success: true });
        });
    });

    describe('feedback', () => {
        it('should return feedback by id', async () => {
            const feedbackId = 'fdb123' as any;
            const feedback = {
                _id: feedbackId,
                page: FeedbackPage.BATTLE,
                content: 'Test feedback',
            };

            mockFeedbackService.getById.mockResolvedValue(feedback);

            const result = await resolver.feedback(feedbackId);

            expect(feedbackService.getById).toHaveBeenCalledWith(feedbackId);
            expect(result).toEqual(feedback);
        });
    });

    describe('feedbacks', () => {
        it('should return paginated feedbacks list', async () => {
            const filters = {
                page: 1,
                limit: 10,
                status: FeedbackStatus.PENDING,
            };
            const expectedResult = {
                edges: [],
                pageInfo: { hasNextPage: false, hasPreviousPage: false },
                totalCount: 0,
            };

            mockFeedbackService.list.mockResolvedValue(expectedResult);

            const result = await resolver.feedbacks(filters);

            expect(feedbackService.list).toHaveBeenCalledWith(filters);
            expect(result).toEqual(expectedResult);
        });

        it('should return feedbacks without filters', async () => {
            const expectedResult = {
                edges: [],
                pageInfo: { hasNextPage: false, hasPreviousPage: false },
                totalCount: 0,
            };

            mockFeedbackService.list.mockResolvedValue(expectedResult);

            const result = await resolver.feedbacks();

            expect(feedbackService.list).toHaveBeenCalledWith(undefined);
            expect(result).toEqual(expectedResult);
        });
    });

    describe('deleteFeedback', () => {
        it('should delete feedback successfully', async () => {
            const feedbackId = 'fdb123' as any;

            mockFeedbackService.delete.mockResolvedValue(true);

            const result = await resolver.deleteFeedback(feedbackId, mockContext as any);

            expect(feedbackService.delete).toHaveBeenCalledWith(
                feedbackId,
                'test@example.com',
            );
            expect(result).toBe(true);
        });
    });

    describe('updateFeedback', () => {
        it('should update feedback successfully', async () => {
            const feedbackId = 'fdb123' as any;
            const input = {
                content: 'Updated content',
            };
            const updatedFeedback = {
                _id: feedbackId,
                ...input,
                updatedBy: 'user123',
            };

            mockFeedbackService.update.mockResolvedValue(updatedFeedback);

            const result = await resolver.updateFeedback(
                input,
                feedbackId,
                mockContext as any,
            );

            expect(feedbackService.update).toHaveBeenCalledWith(
                { ...input, updatedBy: 'user123' },
                feedbackId,
            );
            expect(result).toEqual(updatedFeedback);
        });
    });

    describe('updateFeedbackStatus', () => {
        it('should update feedback status successfully', async () => {
            const feedbackId = 'fdb123' as any;
            const status = FeedbackStatus.APPROVED;
            const updatedFeedback = {
                _id: feedbackId,
                status,
                updatedBy: 'user123',
            };

            mockFeedbackService.updateStatus.mockResolvedValue(updatedFeedback);

            const result = await resolver.updateFeedbackStatus(
                feedbackId,
                status,
                mockContext as any,
            );

            expect(feedbackService.updateStatus).toHaveBeenCalledWith(
                status,
                feedbackId,
                'user123',
            );
            expect(result).toEqual(updatedFeedback);
        });
    });

    describe('getFeedbackStats', () => {
        it('should return feedback statistics', async () => {
            mockFeedbackService.countDocuments.mockResolvedValue(100);
            mockFeedbackService.countByPage
                .mockResolvedValueOnce(25) // emcee
                .mockResolvedValueOnce(30) // battle
                .mockResolvedValueOnce(20) // verse
                .mockResolvedValueOnce(15) // league
                .mockResolvedValueOnce(10); // location

            const result = await resolver.getFeedbackStats();

            expect(feedbackService.countDocuments).toHaveBeenCalled();
            expect(feedbackService.countByPage).toHaveBeenCalledWith('emcee');
            expect(feedbackService.countByPage).toHaveBeenCalledWith('battle');
            expect(feedbackService.countByPage).toHaveBeenCalledWith('verse');
            expect(feedbackService.countByPage).toHaveBeenCalledWith('league');
            expect(feedbackService.countByPage).toHaveBeenCalledWith('location');
            expect(result).toEqual({
                total: 100,
                emcee: 25,
                battle: 30,
                verse: 20,
                league: 15,
                location: 10,
            });
        });
    });

    describe('createdBy', () => {
        it('should populate and return createdBy user', async () => {
            const mockFeedback = {
                populate: jest.fn().mockReturnThis(),
                createdBy: { _id: 'user123', firstName: 'Test', lastName: 'User' },
            };

            const result = await resolver.createdBy(mockFeedback as any);

            expect(mockFeedback.populate).toHaveBeenCalledWith({
                path: 'createdBy',
                model: 'User',
            });
            expect(result).toEqual(mockFeedback.createdBy);
        });

        it('should return null when createdBy is null', async () => {
            const mockFeedback = {
                populate: jest.fn().mockReturnThis(),
                createdBy: null,
            };

            const result = await resolver.createdBy(mockFeedback as any);

            expect(result).toBeNull();
        });
    });

    describe('updatedBy', () => {
        it('should populate and return updatedBy user', async () => {
            const mockFeedback = {
                populate: jest.fn().mockReturnThis(),
                updatedBy: { _id: 'user456', firstName: 'Updated', lastName: 'User' },
            };

            const result = await resolver.updatedBy(mockFeedback as any);

            expect(mockFeedback.populate).toHaveBeenCalledWith({
                path: 'updatedBy',
                model: 'User',
            });
            expect(result).toEqual(mockFeedback.updatedBy);
        });

        it('should return null when updatedBy is null', async () => {
            const mockFeedback = {
                populate: jest.fn().mockReturnThis(),
                updatedBy: null,
            };

            const result = await resolver.updatedBy(mockFeedback as any);

            expect(result).toBeNull();
        });
    });

    describe('slug', () => {
        it('should resolve slug for feedback', async () => {
            const mockFeedback = {
                _id: 'fdb123',
                page: FeedbackPage.BATTLE,
                pageId: 'battle123',
            };
            const expectedSlug = 'battle-slug';

            mockFeedbackService.getSlugByPageAndId.mockResolvedValue(expectedSlug);

            const result = await resolver.slug(mockFeedback as any);

            expect(feedbackService.getSlugByPageAndId).toHaveBeenCalledWith(
                FeedbackPage.BATTLE,
                'battle123',
            );
            expect(result).toBe(expectedSlug);
        });

        it('should return null when slug not found', async () => {
            const mockFeedback = {
                _id: 'fdb123',
                page: FeedbackPage.BATTLE,
                pageId: 'battle123',
            };

            mockFeedbackService.getSlugByPageAndId.mockResolvedValue(null);

            const result = await resolver.slug(mockFeedback as any);

            expect(result).toBeNull();
        });
    });
});

