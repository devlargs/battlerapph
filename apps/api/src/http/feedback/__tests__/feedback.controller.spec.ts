import { Test, TestingModule } from '@nestjs/testing';
import { MOCK_FEEDBACK_SERVICE } from '../../../mocks';
import { FeedbackPage } from '../../../modules/feedback/feedback.model';
import { FeedbackService } from '../../../modules/feedback/feedback.service';
import { FeedbackController } from '../feedback.controller';

describe('FeedbackController', () => {
    let controller: FeedbackController;

    const MOCK_FEEDBACK_DATA = {
        _id: 'feedback_123',
        page: FeedbackPage.BATTLE,
        pageId: 'battle_123',
        content: 'Test feedback',
        status: 'PENDING',
        createdBy: 'user_123',
        ipAddress: '127.0.0.1',
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [FeedbackController],
            providers: [
                {
                    provide: FeedbackService,
                    useValue: MOCK_FEEDBACK_SERVICE,
                },
            ],
        }).compile();

        controller = module.get<FeedbackController>(FeedbackController);

        jest.clearAllMocks();
    });

    describe('createFeedback', () => {
        it('should create feedback successfully', async () => {
            const input = {
                page: FeedbackPage.BATTLE,
                pageId: 'battle_123',
                content: 'Test feedback',
                captchaToken: 'valid-captcha-token',
            };
            const clientIp = '127.0.0.1';
            const req = { user: { id: 'user_123' } };
            MOCK_FEEDBACK_SERVICE.create.mockResolvedValue({ success: true });

            const result = await controller.createFeedback(input, clientIp, req);

            expect(MOCK_FEEDBACK_SERVICE.create).toHaveBeenCalledWith(
                {
                    ...input,
                    createdBy: req.user.id,
                },
                clientIp,
            );
            expect(result).toEqual({ success: true });
        });

        it('should add createdBy from authenticated user', async () => {
            const input = {
                page: FeedbackPage.EMCEE,
                pageId: 'emcee_456',
                content: 'Another feedback',
                captchaToken: 'valid-captcha-token',
            };
            const clientIp = '192.168.1.1';
            const req = { user: { id: 'user_456' } };
            MOCK_FEEDBACK_SERVICE.create.mockResolvedValue({ success: true });

            await controller.createFeedback(input, clientIp, req);

            expect(MOCK_FEEDBACK_SERVICE.create).toHaveBeenCalledWith(
                {
                    ...input,
                    createdBy: 'user_456',
                },
                clientIp,
            );
        });
    });

    describe('getUserFeedback', () => {
        it('should get user feedback with default pagination', async () => {
            const userId = 'user_123';
            MOCK_FEEDBACK_SERVICE.getUserFeedbackWithSlugs.mockResolvedValue({
                data: [MOCK_FEEDBACK_DATA],
                pageInfo: {
                    hasNextPage: false,
                    hasPreviousPage: false,
                    totalCount: 1,
                    totalPages: 1,
                    currentPage: 1,
                },
            });

            const result = await controller.getUserFeedback(userId);

            expect(
                MOCK_FEEDBACK_SERVICE.getUserFeedbackWithSlugs,
            ).toHaveBeenCalledWith(userId, 1, 10);
            expect(result.data).toHaveLength(1);
            expect(result.pageInfo.currentPage).toBe(1);
        });

        it('should get user feedback with custom pagination', async () => {
            const userId = 'user_123';
            const page = '2';
            const limit = '20';
            MOCK_FEEDBACK_SERVICE.getUserFeedbackWithSlugs.mockResolvedValue({
                data: [MOCK_FEEDBACK_DATA],
                pageInfo: {
                    hasNextPage: false,
                    hasPreviousPage: true,
                    totalCount: 25,
                    totalPages: 2,
                    currentPage: 2,
                },
            });

            const result = await controller.getUserFeedback(userId, page, limit);

            expect(
                MOCK_FEEDBACK_SERVICE.getUserFeedbackWithSlugs,
            ).toHaveBeenCalledWith(userId, 2, 20);
            expect(result.pageInfo.currentPage).toBe(2);
            expect(result.pageInfo.hasPreviousPage).toBe(true);
        });

        it('should handle invalid page number gracefully', async () => {
            const userId = 'user_123';
            const page = 'invalid';
            const limit = 'also-invalid';
            MOCK_FEEDBACK_SERVICE.getUserFeedbackWithSlugs.mockResolvedValue({
                data: [MOCK_FEEDBACK_DATA],
                pageInfo: {
                    hasNextPage: false,
                    hasPreviousPage: false,
                    totalCount: 1,
                    totalPages: 1,
                    currentPage: 1,
                },
            });

            const result = await controller.getUserFeedback(userId, page, limit);

            // Should default to page 1 and limit 10
            expect(
                MOCK_FEEDBACK_SERVICE.getUserFeedbackWithSlugs,
            ).toHaveBeenCalledWith(userId, 1, 10);
            expect(result.pageInfo.currentPage).toBe(1);
        });
    });
});

