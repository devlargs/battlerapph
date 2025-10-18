import { BadRequestException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { ResourceNotFoundError } from 'src/types/errors';
import * as paginateWithFiltersModule from 'src/utils/paginateWithFilters';
import { Battle } from '../../battle/battle.model';
import { RecaptchaService } from '../../common/recaptcha/recaptcha.service';
import { RoleService } from '../../common/role/role.service';
import { Emcee } from '../../emcee/emcee.model';
import { League } from '../../league/league.model';
import { Location } from '../../location/location.model';
import {
    CreateFeedbackInput,
    FeedbackFilterInput,
    UpdateFeedbackInput,
} from '../feedback.input';
import {
    Feedback,
    FeedbackPage,
    FeedbackStatus,
} from '../feedback.model';
import { FeedbackService } from '../feedback.service';

describe('FeedbackService', () => {
    let service: FeedbackService;

    const mockFeedbackModel = jest.fn() as any;
    mockFeedbackModel.findById = jest.fn();
    mockFeedbackModel.find = jest.fn();
    mockFeedbackModel.findOne = jest.fn();
    mockFeedbackModel.findOneAndUpdate = jest.fn();
    mockFeedbackModel.deleteOne = jest.fn();
    mockFeedbackModel.countDocuments = jest.fn();

    const mockBattleModel = jest.fn() as any;
    mockBattleModel.findById = jest.fn();

    const mockEmceeModel = jest.fn() as any;
    mockEmceeModel.findById = jest.fn();

    const mockLeagueModel = jest.fn() as any;
    mockLeagueModel.findById = jest.fn();

    const mockLocationModel = jest.fn() as any;
    mockLocationModel.findById = jest.fn();

    const mockRoleService = {
        isSuperAdmin: jest.fn(),
    };

    const mockRecaptchaService = {
        verifyToken: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                FeedbackService,
                {
                    provide: getModelToken(Feedback.name),
                    useValue: mockFeedbackModel,
                },
                {
                    provide: getModelToken(Battle.name),
                    useValue: mockBattleModel,
                },
                {
                    provide: getModelToken(Emcee.name),
                    useValue: mockEmceeModel,
                },
                {
                    provide: getModelToken(League.name),
                    useValue: mockLeagueModel,
                },
                {
                    provide: getModelToken(Location.name),
                    useValue: mockLocationModel,
                },
                {
                    provide: RoleService,
                    useValue: mockRoleService,
                },
                {
                    provide: RecaptchaService,
                    useValue: mockRecaptchaService,
                },
            ],
        }).compile();

        service = module.get<FeedbackService>(FeedbackService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('create', () => {
        const validInput: CreateFeedbackInput = {
            page: FeedbackPage.BATTLE,
            pageId: 'battle123',
            content: 'Great battle!',
            captchaToken: 'valid-token',
        };

        it('should create feedback successfully when captcha is valid', async () => {
            const ipAddress = '192.168.1.1';
            const savedFeedback = { _id: 'fdb123', ...validInput, ipAddress };

            mockRecaptchaService.verifyToken.mockResolvedValue(true);
            const mockSave = jest.fn().mockResolvedValue(savedFeedback);
            mockFeedbackModel.mockReturnValue({ save: mockSave });

            const result = await service.create(validInput, ipAddress);

            expect(mockRecaptchaService.verifyToken).toHaveBeenCalledWith(
                validInput.captchaToken,
            );
            expect(mockFeedbackModel).toHaveBeenCalledWith({
                page: validInput.page,
                pageId: validInput.pageId,
                content: validInput.content,
                ipAddress,
            });
            expect(mockSave).toHaveBeenCalled();
            expect(result).toEqual({ success: true });
        });

        it('should throw BadRequestException when captcha is invalid', async () => {
            const ipAddress = '192.168.1.1';

            mockRecaptchaService.verifyToken.mockResolvedValue(false);

            await expect(service.create(validInput, ipAddress)).rejects.toThrow(
                BadRequestException,
            );
            expect(mockRecaptchaService.verifyToken).toHaveBeenCalledWith(
                validInput.captchaToken,
            );
        });

        it('should return success false when error occurs during save', async () => {
            const ipAddress = '192.168.1.1';

            mockRecaptchaService.verifyToken.mockResolvedValue(true);
            const mockSave = jest.fn().mockRejectedValue(new Error('Save error'));
            mockFeedbackModel.mockReturnValue({ save: mockSave });

            const result = await service.create(validInput, ipAddress);

            expect(result).toEqual({ success: false });
        });
    });

    describe('getById', () => {
        it('should return feedback by id', async () => {
            const feedbackId = 'fdb123' as any;
            const feedback = { _id: feedbackId, content: 'Test feedback' };

            const mockExec = jest.fn().mockResolvedValue(feedback);
            const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
            mockFeedbackModel.findById.mockReturnValue({ select: mockSelect });

            const result = await service.getById(feedbackId);

            expect(mockFeedbackModel.findById).toHaveBeenCalledWith(feedbackId);
            expect(mockSelect).toHaveBeenCalledWith('');
            expect(mockExec).toHaveBeenCalled();
            expect(result).toEqual(feedback);
        });

        it('should return feedback by id with select fields', async () => {
            const feedbackId = 'fdb123' as any;
            const selectFields = ['content', 'page'];
            const feedback = { _id: feedbackId, content: 'Test feedback' };

            const mockExec = jest.fn().mockResolvedValue(feedback);
            const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
            mockFeedbackModel.findById.mockReturnValue({ select: mockSelect });

            const result = await service.getById(feedbackId, selectFields);

            expect(mockFeedbackModel.findById).toHaveBeenCalledWith(feedbackId);
            expect(mockSelect).toHaveBeenCalledWith(selectFields);
            expect(result).toEqual(feedback);
        });
    });

    describe('getByUserId', () => {
        it('should return feedbacks by user id sorted by createdAt', async () => {
            const userId = 'user123';
            const feedbacks = [
                { _id: 'fdb1', createdBy: userId },
                { _id: 'fdb2', createdBy: userId },
            ];

            const mockExec = jest.fn().mockResolvedValue(feedbacks);
            const mockSort = jest.fn().mockReturnValue({ exec: mockExec });
            const mockFind = jest.fn().mockReturnValue({ sort: mockSort });
            mockFeedbackModel.find.mockImplementation(mockFind);

            const result = await service.getByUserId(userId);

            expect(mockFeedbackModel.find).toHaveBeenCalledWith({
                createdBy: userId,
            });
            expect(mockSort).toHaveBeenCalledWith({ createdAt: -1 });
            expect(result).toEqual(feedbacks);
        });
    });

    describe('getUserFeedbackWithSlugs', () => {
        it('should return paginated user feedback with slugs', async () => {
            const userId = 'user123';
            const page = 1;
            const limit = 10;
            const feedbacks = [
                {
                    _id: 'fdb1',
                    page: FeedbackPage.BATTLE,
                    pageId: 'battle123',
                    toObject: jest.fn().mockReturnValue({
                        _id: 'fdb1',
                        page: FeedbackPage.BATTLE,
                        pageId: 'battle123',
                    }),
                },
            ];

            mockFeedbackModel.countDocuments.mockResolvedValue(1);
            const mockExec = jest.fn().mockResolvedValue(feedbacks);
            const mockLimit = jest.fn().mockReturnValue({ exec: mockExec });
            const mockSkip = jest.fn().mockReturnValue({ limit: mockLimit });
            const mockSort = jest.fn().mockReturnValue({ skip: mockSkip });
            const mockFind = jest.fn().mockReturnValue({ sort: mockSort });
            mockFeedbackModel.find.mockImplementation(mockFind);

            const mockBattle = { _id: 'battle123', slug: 'battle-slug' };
            const mockBattleExec = jest.fn().mockResolvedValue(mockBattle);
            const mockBattleSelect = jest.fn().mockReturnValue({
                exec: mockBattleExec,
            });
            mockBattleModel.findById.mockReturnValue({ select: mockBattleSelect });

            const result = await service.getUserFeedbackWithSlugs(
                userId,
                page,
                limit,
            );

            expect(mockFeedbackModel.countDocuments).toHaveBeenCalledWith({
                createdBy: userId,
            });
            expect(mockFeedbackModel.find).toHaveBeenCalledWith({
                createdBy: userId,
            });
            expect(result.data).toHaveLength(1);
            expect(result.data[0].slug).toBe('battle-slug');
            expect(result.pageInfo).toEqual({
                hasNextPage: false,
                hasPreviousPage: false,
                totalCount: 1,
                totalPages: 1,
                currentPage: 1,
            });
        });

        it('should handle battle not found gracefully', async () => {
            const userId = 'user123';
            const feedbacks = [
                {
                    _id: 'fdb1',
                    page: FeedbackPage.BATTLE,
                    pageId: 'battle123',
                    toObject: jest.fn().mockReturnValue({
                        _id: 'fdb1',
                        page: FeedbackPage.BATTLE,
                        pageId: 'battle123',
                    }),
                },
            ];

            mockFeedbackModel.countDocuments.mockResolvedValue(1);
            const mockExec = jest.fn().mockResolvedValue(feedbacks);
            const mockLimit = jest.fn().mockReturnValue({ exec: mockExec });
            const mockSkip = jest.fn().mockReturnValue({ limit: mockLimit });
            const mockSort = jest.fn().mockReturnValue({ skip: mockSkip });
            const mockFind = jest.fn().mockReturnValue({ sort: mockSort });
            mockFeedbackModel.find.mockImplementation(mockFind);

            mockBattleModel.findById.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue(null),
                }),
            });

            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

            const result = await service.getUserFeedbackWithSlugs(userId);

            expect(result.data[0].slug).toBeUndefined();
            consoleSpy.mockRestore();
        });

        it('should skip slug resolution for non-battle feedback', async () => {
            const userId = 'user123';
            const feedbacks = [
                {
                    _id: 'fdb1',
                    page: FeedbackPage.EMCEE,
                    pageId: 'emcee123',
                    toObject: jest.fn().mockReturnValue({
                        _id: 'fdb1',
                        page: FeedbackPage.EMCEE,
                        pageId: 'emcee123',
                    }),
                },
            ];

            mockFeedbackModel.countDocuments.mockResolvedValue(1);
            const mockExec = jest.fn().mockResolvedValue(feedbacks);
            const mockLimit = jest.fn().mockReturnValue({ exec: mockExec });
            const mockSkip = jest.fn().mockReturnValue({ limit: mockLimit });
            const mockSort = jest.fn().mockReturnValue({ skip: mockSkip });
            const mockFind = jest.fn().mockReturnValue({ sort: mockSort });
            mockFeedbackModel.find.mockImplementation(mockFind);

            const result = await service.getUserFeedbackWithSlugs(userId);

            expect(mockBattleModel.findById).not.toHaveBeenCalled();
            expect(result.data[0].slug).toBeUndefined();
        });
    });

    describe('delete', () => {
        it('should delete feedback successfully when user is super admin', async () => {
            const feedbackId = 'fdb123' as any;
            const userEmail = 'admin@example.com';
            const feedback = { _id: feedbackId, content: 'Test' };

            const mockExec = jest.fn().mockResolvedValue(feedback);
            const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
            mockFeedbackModel.findById.mockReturnValue({ select: mockSelect });

            mockRoleService.isSuperAdmin.mockResolvedValue(true);
            mockFeedbackModel.deleteOne.mockResolvedValue({ deletedCount: 1 });

            const result = await service.delete(feedbackId, userEmail);

            expect(mockFeedbackModel.findById).toHaveBeenCalledWith(feedbackId);
            expect(mockRoleService.isSuperAdmin).toHaveBeenCalledWith(userEmail);
            expect(mockFeedbackModel.deleteOne).toHaveBeenCalledWith({
                _id: feedbackId,
            });
            expect(result).toBe(true);
        });

        it('should throw ResourceNotFoundError when feedback not found', async () => {
            const feedbackId = 'fdb123' as any;
            const userEmail = 'admin@example.com';

            const mockExec = jest.fn().mockResolvedValue(null);
            const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
            mockFeedbackModel.findById.mockReturnValue({ select: mockSelect });

            await expect(service.delete(feedbackId, userEmail)).rejects.toThrow(
                new ResourceNotFoundError('Feedback not found'),
            );
        });

        it('should throw error when user is not super admin', async () => {
            const feedbackId = 'fdb123' as any;
            const userEmail = 'user@example.com';
            const feedback = { _id: feedbackId, content: 'Test' };

            const mockExec = jest.fn().mockResolvedValue(feedback);
            const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
            mockFeedbackModel.findById.mockReturnValue({ select: mockSelect });

            mockRoleService.isSuperAdmin.mockResolvedValue(false);

            await expect(service.delete(feedbackId, userEmail)).rejects.toThrow(
                'You do not have permission to delete this feedback',
            );
        });
    });

    describe('list', () => {
        it('should return paginated feedback list', async () => {
            const filters: FeedbackFilterInput = {
                page: 1,
                limit: 10,
                status: FeedbackStatus.PENDING,
            };
            const expectedResult = {
                edges: [],
                pageInfo: { hasNextPage: false, hasPreviousPage: false },
                totalCount: 0,
            };

            const mockPaginateWithFilters = jest
                .fn()
                .mockResolvedValue(expectedResult);
            jest
                .spyOn(paginateWithFiltersModule, 'paginateWithFilters')
                .mockImplementation(mockPaginateWithFilters);

            const result = await service.list(filters);

            expect(mockPaginateWithFilters).toHaveBeenCalledWith(
                mockFeedbackModel,
                {
                    page: 1,
                    limit: 10,
                    sortBy: undefined,
                    sortOrder: undefined,
                    status: { equals: FeedbackStatus.PENDING },
                },
            );
            expect(result).toEqual(expectedResult);
        });

        it('should handle filters without status', async () => {
            const filters: FeedbackFilterInput = { page: 1, limit: 10 };
            const expectedResult = {
                edges: [],
                pageInfo: { hasNextPage: false, hasPreviousPage: false },
                totalCount: 0,
            };

            const mockPaginateWithFilters = jest
                .fn()
                .mockResolvedValue(expectedResult);
            jest
                .spyOn(paginateWithFiltersModule, 'paginateWithFilters')
                .mockImplementation(mockPaginateWithFilters);

            const result = await service.list(filters);

            expect(mockPaginateWithFilters).toHaveBeenCalledWith(
                mockFeedbackModel,
                {
                    page: 1,
                    limit: 10,
                    sortBy: undefined,
                    sortOrder: undefined,
                },
            );
            expect(result).toEqual(expectedResult);
        });
    });

    describe('update', () => {
        it('should update feedback successfully', async () => {
            const feedbackId = 'fdb123' as any;
            const input: UpdateFeedbackInput = {
                content: 'Updated content',
                updatedBy: 'user123',
            };
            const existingFeedback = { _id: feedbackId, content: 'Old content' };
            const updatedFeedback = { _id: feedbackId, ...input };

            const mockExec = jest.fn().mockResolvedValue(existingFeedback);
            const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
            mockFeedbackModel.findById.mockReturnValue({ select: mockSelect });

            mockFeedbackModel.findOneAndUpdate.mockResolvedValue(updatedFeedback);

            const result = await service.update(input, feedbackId);

            expect(mockFeedbackModel.findById).toHaveBeenCalledWith(feedbackId);
            expect(mockFeedbackModel.findOneAndUpdate).toHaveBeenCalledWith(
                { _id: feedbackId },
                input,
                { new: true },
            );
            expect(result).toEqual(updatedFeedback);
        });

        it('should throw ResourceNotFoundError when feedback not found', async () => {
            const feedbackId = 'fdb123' as any;
            const input: UpdateFeedbackInput = { content: 'Updated content' };

            const mockExec = jest.fn().mockResolvedValue(null);
            const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
            mockFeedbackModel.findById.mockReturnValue({ select: mockSelect });

            await expect(service.update(input, feedbackId)).rejects.toThrow(
                new ResourceNotFoundError('Feedback not found'),
            );
        });
    });

    describe('updateStatus', () => {
        it('should update feedback status successfully', async () => {
            const feedbackId = 'fdb123' as any;
            const status = FeedbackStatus.APPROVED;
            const updatedBy = 'user123';
            const existingFeedback = {
                _id: feedbackId,
                status: FeedbackStatus.PENDING,
            };
            const updatedFeedback = { _id: feedbackId, status, updatedBy };

            const mockExec = jest.fn().mockResolvedValue(existingFeedback);
            const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
            mockFeedbackModel.findById.mockReturnValue({ select: mockSelect });

            mockFeedbackModel.findOneAndUpdate.mockResolvedValue(updatedFeedback);

            const result = await service.updateStatus(status, feedbackId, updatedBy);

            expect(mockFeedbackModel.findById).toHaveBeenCalledWith(feedbackId);
            expect(mockFeedbackModel.findOneAndUpdate).toHaveBeenCalledWith(
                { _id: feedbackId },
                { status, updatedBy },
                { new: true },
            );
            expect(result).toEqual(updatedFeedback);
        });

        it('should throw ResourceNotFoundError when feedback not found', async () => {
            const feedbackId = 'fdb123' as any;
            const status = FeedbackStatus.APPROVED;

            const mockExec = jest.fn().mockResolvedValue(null);
            const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
            mockFeedbackModel.findById.mockReturnValue({ select: mockSelect });

            await expect(
                service.updateStatus(status, feedbackId, 'user123'),
            ).rejects.toThrow(new ResourceNotFoundError('Feedback not found'));
        });
    });

    describe('countDocuments', () => {
        it('should return total feedback count', async () => {
            mockFeedbackModel.countDocuments.mockResolvedValue(42);

            const result = await service.countDocuments();

            expect(mockFeedbackModel.countDocuments).toHaveBeenCalledWith();
            expect(result).toBe(42);
        });
    });

    describe('countByPage', () => {
        it('should return count by page type', async () => {
            const page = 'battle';
            mockFeedbackModel.countDocuments.mockResolvedValue(15);

            const result = await service.countByPage(page);

            expect(mockFeedbackModel.countDocuments).toHaveBeenCalledWith({ page });
            expect(result).toBe(15);
        });
    });

    describe('getSlugByPageAndId', () => {
        it('should return battle slug for battle page', async () => {
            const page = FeedbackPage.BATTLE;
            const pageId = 'battle123';
            const battle = { slug: 'battle-slug' };

            const mockExec = jest.fn().mockResolvedValue(battle);
            const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
            mockBattleModel.findById.mockReturnValue({ select: mockSelect });

            const result = await service.getSlugByPageAndId(page, pageId);

            expect(mockBattleModel.findById).toHaveBeenCalledWith(pageId);
            expect(mockSelect).toHaveBeenCalledWith('slug');
            expect(result).toBe('battle-slug');
        });

        it('should return emcee slug for emcee page', async () => {
            const page = FeedbackPage.EMCEE;
            const pageId = 'emcee123';
            const emcee = { slug: 'emcee-slug' };

            const mockExec = jest.fn().mockResolvedValue(emcee);
            const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
            mockEmceeModel.findById.mockReturnValue({ select: mockSelect });

            const result = await service.getSlugByPageAndId(page, pageId);

            expect(mockEmceeModel.findById).toHaveBeenCalledWith(pageId);
            expect(result).toBe('emcee-slug');
        });

        it('should return league slug for league page', async () => {
            const page = FeedbackPage.LEAGUE;
            const pageId = 'league123';
            const league = { slug: 'league-slug' };

            const mockExec = jest.fn().mockResolvedValue(league);
            const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
            mockLeagueModel.findById.mockReturnValue({ select: mockSelect });

            const result = await service.getSlugByPageAndId(page, pageId);

            expect(mockLeagueModel.findById).toHaveBeenCalledWith(pageId);
            expect(result).toBe('league-slug');
        });

        it('should return location slug for location page', async () => {
            const page = FeedbackPage.LOCATION;
            const pageId = 'location123';
            const location = { slug: 'location-slug' };

            const mockExec = jest.fn().mockResolvedValue(location);
            const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
            mockLocationModel.findById.mockReturnValue({ select: mockSelect });

            const result = await service.getSlugByPageAndId(page, pageId);

            expect(mockLocationModel.findById).toHaveBeenCalledWith(pageId);
            expect(result).toBe('location-slug');
        });

        it('should return battle slug for verse page', async () => {
            const page = FeedbackPage.VERSE;
            const pageId = 'battle123';
            const battle = { slug: 'verse-battle-slug' };

            const mockExec = jest.fn().mockResolvedValue(battle);
            const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
            mockBattleModel.findById.mockReturnValue({ select: mockSelect });

            const result = await service.getSlugByPageAndId(page, pageId);

            expect(mockBattleModel.findById).toHaveBeenCalledWith(pageId);
            expect(result).toBe('verse-battle-slug');
        });

        it('should return null when document not found', async () => {
            const page = FeedbackPage.BATTLE;
            const pageId = 'battle123';

            const mockExec = jest.fn().mockResolvedValue(null);
            const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
            mockBattleModel.findById.mockReturnValue({ select: mockSelect });

            const result = await service.getSlugByPageAndId(page, pageId);

            expect(result).toBeNull();
        });

        it('should return null when document has no slug', async () => {
            const page = FeedbackPage.BATTLE;
            const pageId = 'battle123';
            const battle = { _id: 'battle123' };

            const mockExec = jest.fn().mockResolvedValue(battle);
            const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
            mockBattleModel.findById.mockReturnValue({ select: mockSelect });

            const result = await service.getSlugByPageAndId(page, pageId);

            expect(result).toBeNull();
        });
    });
});

