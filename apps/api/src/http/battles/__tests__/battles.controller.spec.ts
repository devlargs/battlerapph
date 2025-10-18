import { Test, TestingModule } from '@nestjs/testing';
import { MOCK_BATTLE_SERVICE } from '../../../mocks';
import { BattleService } from '../../../modules/battle/battle.service';
import { BattlesController } from '../battles.controller';

describe('BattlesController', () => {
    let controller: BattlesController;

    const MOCK_BATTLE_CONNECTION = {
        edges: [
            {
                node: {
                    _id: 'battle_123',
                    title: 'Test Battle',
                    slug: 'test-battle',
                    verses: [
                        {
                            text: 'Test verse content',
                            emcee: 'emcee_123',
                        },
                    ],
                },
            },
        ],
        pageInfo: {
            hasNextPage: false,
            hasPreviousPage: false,
        },
        totalCount: 1,
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [BattlesController],
            providers: [
                {
                    provide: BattleService,
                    useValue: MOCK_BATTLE_SERVICE,
                },
            ],
        }).compile();

        controller = module.get<BattlesController>(BattlesController);

        jest.clearAllMocks();
    });

    describe('searchBattles', () => {
        it('should search battles by verse', async () => {
            const filters = {
                searchText: 'test verse',
                page: 1,
                limit: 10,
            };
            MOCK_BATTLE_SERVICE.searchBattlesByVerse.mockResolvedValue(
                MOCK_BATTLE_CONNECTION,
            );

            const result = await controller.searchBattles(filters);

            expect(MOCK_BATTLE_SERVICE.searchBattlesByVerse).toHaveBeenCalledWith(
                filters,
            );
            expect(result).toEqual(MOCK_BATTLE_CONNECTION);
        });

        it('should return empty results when no battles match', async () => {
            const filters = {
                searchText: 'nonexistent verse',
                page: 1,
                limit: 10,
            };
            const emptyConnection = {
                edges: [],
                pageInfo: {
                    hasNextPage: false,
                    hasPreviousPage: false,
                },
                totalCount: 0,
            };
            MOCK_BATTLE_SERVICE.searchBattlesByVerse.mockResolvedValue(
                emptyConnection,
            );

            const result = await controller.searchBattles(filters);

            expect(MOCK_BATTLE_SERVICE.searchBattlesByVerse).toHaveBeenCalledWith(
                filters,
            );
            expect(result).toEqual(emptyConnection);
        });
    });
});

