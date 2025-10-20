import { HttpService } from '@nestjs/axios';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { MOCK_IDS } from 'src/mocks';
import { fetchYoutubeStats } from 'src/utils/fetchYoutubeStats';
import { BattleRecordService } from '../../battle-record/battle-record.service';
import { RoleService } from '../../common/role/role.service';
import { EventService } from '../../event/event.service';
import { JudgeService } from '../../judge/judge.service';
import { S3Service } from '../../s3/s3.service';
import { UpdateYoutubeViewsInput } from '../battle.input';
import { BattleService } from '../battle.service';
import { YoutubeViews } from '../youtube-views.model';

// Mock the fetchYoutubeStats util
jest.mock('src/utils/fetchYoutubeStats');
const mockFetchYoutubeStats = fetchYoutubeStats as jest.MockedFunction<
    typeof fetchYoutubeStats
>;

describe('BattleService - updateYoutubeViews', () => {
    let service: BattleService;
    let mockBattleModel: any;
    let mockYoutubeViewsModel: any;
    let mockConnection: any;
    let mockSession: any;

    beforeEach(async () => {
        mockSession = {
            startTransaction: jest.fn(),
            commitTransaction: jest.fn(),
            abortTransaction: jest.fn(),
            endSession: jest.fn(),
        };

        mockConnection = {
            startSession: jest.fn().mockReturnValue(mockSession),
        };

        mockBattleModel = {
            findOne: jest.fn(),
            findByIdAndUpdate: jest.fn(),
        };

        mockYoutubeViewsModel = {
            create: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                BattleService,
                {
                    provide: getModelToken('Battle'),
                    useValue: mockBattleModel,
                },
                {
                    provide: getModelToken('Event'),
                    useValue: {},
                },
                {
                    provide: getModelToken('League'),
                    useValue: {},
                },
                {
                    provide: getModelToken(YoutubeViews.name),
                    useValue: mockYoutubeViewsModel,
                },
                {
                    provide: getConnectionToken(),
                    useValue: mockConnection,
                },
                {
                    provide: S3Service,
                    useValue: {},
                },
                {
                    provide: BattleRecordService,
                    useValue: {},
                },
                {
                    provide: EventService,
                    useValue: {},
                },
                {
                    provide: RoleService,
                    useValue: {},
                },
                {
                    provide: JudgeService,
                    useValue: {},
                },
                {
                    provide: HttpService,
                    useValue: {},
                },
            ],
        }).compile();

        service = module.get<BattleService>(BattleService);
        jest.clearAllMocks();
    });

    describe('updateYoutubeViews', () => {
        const mockInput: UpdateYoutubeViewsInput = {
            battleSlug: 'test-battle-slug',
        };

        const mockBattle = {
            _id: MOCK_IDS.BATTLE_ID,
            slug: 'test-battle-slug',
            youtubeVideoUrls: ['https://www.youtube.com/watch?v=dQw4w9WgXcQ'],
            updatedAt: new Date(Date.now() - 25 * 60 * 60 * 1000), // 25 hours ago
        };

        it('should successfully update YouTube views when 24+ hours have passed', async () => {
            mockBattleModel.findOne.mockReturnValue({
                session: jest.fn().mockResolvedValue(mockBattle),
            });

            mockBattleModel.findByIdAndUpdate.mockReturnValue({
                session: jest.fn().mockResolvedValue({}),
            });

            mockYoutubeViewsModel.create.mockResolvedValue([{}]);

            mockFetchYoutubeStats.mockResolvedValue({
                views: 1000,
                likes: 50,
            });

            const result = await service.updateYoutubeViews(
                mockInput,
                MOCK_IDS.USER_ID,
                '192.168.1.1',
            );

            expect(result).toEqual({
                success: true,
                message: 'YouTube views updated successfully',
            });

            expect(mockSession.startTransaction).toHaveBeenCalled();
            expect(mockSession.commitTransaction).toHaveBeenCalled();
            expect(mockSession.endSession).toHaveBeenCalled();
            expect(mockFetchYoutubeStats).toHaveBeenCalledWith(
                'dQw4w9WgXcQ',
                expect.anything(),
            );
            expect(mockYoutubeViewsModel.create).toHaveBeenCalledWith(
                [
                    {
                        battleSlug: 'test-battle-slug',
                        ipAddress: '192.168.1.1',
                        createdBy: MOCK_IDS.USER_ID,
                        updatedBy: MOCK_IDS.USER_ID,
                    },
                ],
                { session: mockSession },
            );
        });

        it('should return failure when battle was updated less than 24 hours ago', async () => {
            const recentBattle = {
                ...mockBattle,
                updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
            };

            mockBattleModel.findOne.mockReturnValue({
                session: jest.fn().mockResolvedValue(recentBattle),
            });

            const result = await service.updateYoutubeViews(
                mockInput,
                MOCK_IDS.USER_ID,
                '192.168.1.1',
            );

            expect(result).toEqual({
                success: false,
                message: 'YouTube views were updated less than 24 hours ago',
            });

            expect(mockSession.abortTransaction).toHaveBeenCalled();
            expect(mockSession.endSession).toHaveBeenCalled();
            expect(mockFetchYoutubeStats).not.toHaveBeenCalled();
        });

        it('should throw ValidationError when battle is not found', async () => {
            mockBattleModel.findOne.mockReturnValue({
                session: jest.fn().mockResolvedValue(null),
            });

            await expect(
                service.updateYoutubeViews(mockInput, MOCK_IDS.USER_ID, '192.168.1.1'),
            ).rejects.toThrow('Battle not found');

            expect(mockSession.abortTransaction).toHaveBeenCalled();
            expect(mockSession.endSession).toHaveBeenCalled();
        });

        it('should throw ValidationError when no YouTube video URLs found', async () => {
            const battleWithoutVideos = {
                ...mockBattle,
                youtubeVideoUrls: [],
            };

            mockBattleModel.findOne.mockReturnValue({
                session: jest.fn().mockResolvedValue(battleWithoutVideos),
            });

            await expect(
                service.updateYoutubeViews(mockInput, MOCK_IDS.USER_ID, '192.168.1.1'),
            ).rejects.toThrow('No YouTube video URLs found for this battle');

            expect(mockSession.abortTransaction).toHaveBeenCalled();
            expect(mockSession.endSession).toHaveBeenCalled();
        });

        it('should throw ValidationError when YouTube URL is invalid', async () => {
            const battleWithInvalidUrl = {
                ...mockBattle,
                youtubeVideoUrls: ['https://invalid-url.com'],
            };

            mockBattleModel.findOne.mockReturnValue({
                session: jest.fn().mockResolvedValue(battleWithInvalidUrl),
            });

            await expect(
                service.updateYoutubeViews(mockInput, MOCK_IDS.USER_ID, '192.168.1.1'),
            ).rejects.toThrow('Invalid YouTube video URL');

            expect(mockSession.abortTransaction).toHaveBeenCalled();
            expect(mockSession.endSession).toHaveBeenCalled();
        });

        it('should handle transaction rollback on error', async () => {
            mockBattleModel.findOne.mockReturnValue({
                session: jest.fn().mockResolvedValue(mockBattle),
            });

            mockFetchYoutubeStats.mockRejectedValue(new Error('API Error'));

            await expect(
                service.updateYoutubeViews(mockInput, MOCK_IDS.USER_ID, '192.168.1.1'),
            ).rejects.toThrow('API Error');

            expect(mockSession.abortTransaction).toHaveBeenCalled();
            expect(mockSession.endSession).toHaveBeenCalled();
        });
    });
});
