import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import {
  MOCK_BATTLE,
  MOCK_BATTLE_2,
  MOCK_BATTLE_FILTER_INPUT,
  MOCK_BATTLE_PROMO,
  MOCK_BATTLE_SERVICE,
  MOCK_CONFIG_SERVICE,
  MOCK_CONTEXT,
  MOCK_CREATE_BATTLE_INPUT,
  MOCK_CREATE_BATTLE_PROMO_INPUT,
  MOCK_IDS,
  MOCK_UPDATE_BATTLE_INPUT,
} from '../../../mocks';
import { VerseStatus } from '../battle.enum';
import { BattleResolver } from '../battle.resolver';
import { BattleService } from '../battle.service';

describe('BattleResolver', () => {
  let resolver: BattleResolver;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BattleResolver,
        {
          provide: BattleService,
          useValue: MOCK_BATTLE_SERVICE,
        },
        {
          provide: ConfigService,
          useValue: MOCK_CONFIG_SERVICE,
        },
      ],
    }).compile();

    resolver = module.get<BattleResolver>(BattleResolver);

    jest.clearAllMocks();
  });

  describe('battle', () => {
    it('should return a battle by id', async () => {
      const battleId = MOCK_IDS.BATTLE_ID;
      MOCK_BATTLE_SERVICE.getById.mockResolvedValue(MOCK_BATTLE);

      const result = await resolver.battle(battleId);

      expect(MOCK_BATTLE_SERVICE.getById).toHaveBeenCalledWith(battleId);
      expect(result).toEqual(MOCK_BATTLE);
    });

    it('should return null when battle not found', async () => {
      const battleId = MOCK_IDS.BATTLE_ID_2;
      MOCK_BATTLE_SERVICE.getById.mockResolvedValue(null);

      const result = await resolver.battle(battleId);

      expect(MOCK_BATTLE_SERVICE.getById).toHaveBeenCalledWith(battleId);
      expect(result).toBeNull();
    });
  });

  describe('battles', () => {
    it('should return battles list with filters', async () => {
      const mockConnection = {
        edges: [{ node: MOCK_BATTLE, cursor: 'cursor1' }],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: false,
          startCursor: 'cursor1',
          endCursor: 'cursor1',
        },
        totalCount: 1,
      };
      MOCK_BATTLE_SERVICE.list.mockResolvedValue(mockConnection);

      const result = await resolver.battles(MOCK_BATTLE_FILTER_INPUT);

      expect(MOCK_BATTLE_SERVICE.list).toHaveBeenCalledWith(
        MOCK_BATTLE_FILTER_INPUT,
      );
      expect(result).toEqual(mockConnection);
    });

    it('should return battles list without filters', async () => {
      const mockConnection = {
        edges: [{ node: MOCK_BATTLE, cursor: 'cursor1' }],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: false,
          startCursor: 'cursor1',
          endCursor: 'cursor1',
        },
        totalCount: 1,
      };
      MOCK_BATTLE_SERVICE.list.mockResolvedValue(mockConnection);

      const result = await resolver.battles();

      expect(MOCK_BATTLE_SERVICE.list).toHaveBeenCalledWith(undefined);
      expect(result).toEqual(mockConnection);
    });
  });

  describe('createBattle', () => {
    it('should create a new battle', async () => {
      const createdBattle = { ...MOCK_BATTLE, ...MOCK_CREATE_BATTLE_INPUT };
      MOCK_BATTLE_SERVICE.create.mockResolvedValue(createdBattle);

      const result = await resolver.createBattle(
        MOCK_CREATE_BATTLE_INPUT,
        MOCK_CONTEXT,
      );

      expect(MOCK_BATTLE_SERVICE.create).toHaveBeenCalledWith(
        MOCK_CREATE_BATTLE_INPUT,
        MOCK_IDS.USER_ID,
      );
      expect(result).toEqual(createdBattle);
    });

    it('should create a promo battle', async () => {
      const createdPromoBattle = {
        ...MOCK_BATTLE_PROMO,
        ...MOCK_CREATE_BATTLE_PROMO_INPUT,
      };
      MOCK_BATTLE_SERVICE.create.mockResolvedValue(createdPromoBattle);

      const result = await resolver.createBattle(
        MOCK_CREATE_BATTLE_PROMO_INPUT,
        MOCK_CONTEXT,
      );

      expect(MOCK_BATTLE_SERVICE.create).toHaveBeenCalledWith(
        MOCK_CREATE_BATTLE_PROMO_INPUT,
        MOCK_IDS.USER_ID,
      );
      expect(result).toEqual(createdPromoBattle);
    });
  });

  describe('deleteBattle', () => {
    it('should delete a battle successfully', async () => {
      const battleId = MOCK_IDS.BATTLE_ID;
      MOCK_BATTLE_SERVICE.delete.mockResolvedValue(true);

      const result = await resolver.deleteBattle(battleId, MOCK_CONTEXT);

      expect(MOCK_BATTLE_SERVICE.delete).toHaveBeenCalledWith(
        battleId,
        MOCK_CONTEXT.req.user.role,
      );
      expect(result).toBe(true);
    });

    it('should return false when battle deletion fails', async () => {
      const battleId = MOCK_IDS.BATTLE_ID;
      MOCK_BATTLE_SERVICE.delete.mockResolvedValue(false);

      const result = await resolver.deleteBattle(battleId, MOCK_CONTEXT);

      expect(MOCK_BATTLE_SERVICE.delete).toHaveBeenCalledWith(
        battleId,
        MOCK_CONTEXT.req.user.role,
      );
      expect(result).toBe(false);
    });
  });

  describe('updateBattle', () => {
    it('should update a battle successfully', async () => {
      const battleId = MOCK_IDS.BATTLE_ID;
      const updatedBattle = { ...MOCK_BATTLE, ...MOCK_UPDATE_BATTLE_INPUT };
      MOCK_BATTLE_SERVICE.update.mockResolvedValue(updatedBattle);

      const result = await resolver.updateBattle(
        MOCK_UPDATE_BATTLE_INPUT,
        battleId,
        MOCK_CONTEXT,
      );

      expect(MOCK_BATTLE_SERVICE.update).toHaveBeenCalledWith(
        MOCK_UPDATE_BATTLE_INPUT,
        battleId,
        MOCK_IDS.USER_ID,
      );
      expect(result).toEqual(updatedBattle);
    });
  });

  describe('updateBattleStatus', () => {
    it('should update battle status successfully', async () => {
      const battleId = MOCK_IDS.BATTLE_ID;
      const status = VerseStatus.IN_PROGRESS;
      MOCK_BATTLE_SERVICE.updateStatus.mockResolvedValue(true);

      const result = await resolver.updateBattleStatus(
        battleId,
        status,
        MOCK_CONTEXT,
      );

      expect(MOCK_BATTLE_SERVICE.updateStatus).toHaveBeenCalledWith(
        battleId,
        status,
        MOCK_IDS.USER_ID,
      );
      expect(result).toBe(true);
    });

    it('should return false when status update fails', async () => {
      const battleId = MOCK_IDS.BATTLE_ID;
      const status = VerseStatus.PUBLISHED;
      MOCK_BATTLE_SERVICE.updateStatus.mockResolvedValue(false);

      const result = await resolver.updateBattleStatus(
        battleId,
        status,
        MOCK_CONTEXT,
      );

      expect(MOCK_BATTLE_SERVICE.updateStatus).toHaveBeenCalledWith(
        battleId,
        status,
        MOCK_IDS.USER_ID,
      );
      expect(result).toBe(false);
    });
  });

  describe('updateBattleVerse', () => {
    it('should update battle verse successfully', async () => {
      const battleId = MOCK_IDS.BATTLE_ID;
      const verse = 'New verse content';
      MOCK_BATTLE_SERVICE.updateVerse.mockResolvedValue(true);

      const result = await resolver.updateBattleVerse(
        battleId,
        verse,
        MOCK_CONTEXT,
      );

      expect(MOCK_BATTLE_SERVICE.updateVerse).toHaveBeenCalledWith(
        battleId,
        verse,
        MOCK_IDS.USER_ID,
      );
      expect(result).toBe(true);
    });

    it('should return false when verse update fails', async () => {
      const battleId = MOCK_IDS.BATTLE_ID;
      const verse = 'Failed verse content';
      MOCK_BATTLE_SERVICE.updateVerse.mockResolvedValue(false);

      const result = await resolver.updateBattleVerse(
        battleId,
        verse,
        MOCK_CONTEXT,
      );

      expect(MOCK_BATTLE_SERVICE.updateVerse).toHaveBeenCalledWith(
        battleId,
        verse,
        MOCK_IDS.USER_ID,
      );
      expect(result).toBe(false);
    });
  });

  describe('getBattleBySlug', () => {
    it('should return a battle by slug', async () => {
      const slug = 'epic-battle';
      MOCK_BATTLE_SERVICE.getBattleBySlug.mockResolvedValue(MOCK_BATTLE);

      const result = await resolver.getBattleBySlug(slug);

      expect(MOCK_BATTLE_SERVICE.getBattleBySlug).toHaveBeenCalledWith(slug);
      expect(result).toEqual(MOCK_BATTLE);
    });

    it('should return null when battle not found by slug', async () => {
      const slug = 'non-existent-battle';
      MOCK_BATTLE_SERVICE.getBattleBySlug.mockResolvedValue(null);

      const result = await resolver.getBattleBySlug(slug);

      expect(MOCK_BATTLE_SERVICE.getBattleBySlug).toHaveBeenCalledWith(slug);
      expect(result).toBeNull();
    });
  });

  describe('getEmceeBattles', () => {
    it('should return battles for a specific emcee', async () => {
      const emceeId = MOCK_IDS.EMCEE_ID;
      const mockBattles = [MOCK_BATTLE, MOCK_BATTLE_2];
      MOCK_BATTLE_SERVICE.getBattlesByEmcee.mockResolvedValue(mockBattles);

      const result = await resolver.getEmceeBattles(emceeId);

      expect(MOCK_BATTLE_SERVICE.getBattlesByEmcee).toHaveBeenCalledWith(
        emceeId,
      );
      expect(result).toEqual(mockBattles);
    });

    it('should return empty array when no battles found for emcee', async () => {
      const emceeId = MOCK_IDS.EMCEE_ID_2;
      MOCK_BATTLE_SERVICE.getBattlesByEmcee.mockResolvedValue([]);

      const result = await resolver.getEmceeBattles(emceeId);

      expect(MOCK_BATTLE_SERVICE.getBattlesByEmcee).toHaveBeenCalledWith(
        emceeId,
      );
      expect(result).toEqual([]);
    });
  });

  describe('getEventBattles', () => {
    it('should return battles for a specific event', async () => {
      const eventId = MOCK_IDS.EVENT_ID;
      const mockBattles = [MOCK_BATTLE, MOCK_BATTLE_2];
      MOCK_BATTLE_SERVICE.getBattlesByEvent.mockResolvedValue(mockBattles);

      const result = await resolver.getEventBattles(eventId);

      expect(MOCK_BATTLE_SERVICE.getBattlesByEvent).toHaveBeenCalledWith(
        eventId,
      );
      expect(result).toEqual(mockBattles);
    });

    it('should return empty array when no battles found for event', async () => {
      const eventId = MOCK_IDS.EVENT_ID_2;
      MOCK_BATTLE_SERVICE.getBattlesByEvent.mockResolvedValue([]);

      const result = await resolver.getEventBattles(eventId);

      expect(MOCK_BATTLE_SERVICE.getBattlesByEvent).toHaveBeenCalledWith(
        eventId,
      );
      expect(result).toEqual([]);
    });
  });

  describe('recentBattlesWithVerses', () => {
    it('should return recent battles with verses using default parameters', async () => {
      const mockBattles = [MOCK_BATTLE, MOCK_BATTLE_2];
      MOCK_BATTLE_SERVICE.getRecentBattlesWithVerses.mockResolvedValue(
        mockBattles,
      );

      const result = await resolver.recentBattlesWithVerses();

      expect(
        MOCK_BATTLE_SERVICE.getRecentBattlesWithVerses,
      ).toHaveBeenCalledWith(undefined, undefined);
      expect(result).toEqual(mockBattles);
    });

    it('should return recent battles with verses using league filter', async () => {
      const mockBattles = [MOCK_BATTLE];
      const input = { league: MOCK_IDS.LEAGUE_ID };
      MOCK_BATTLE_SERVICE.getRecentBattlesWithVerses.mockResolvedValue(
        mockBattles,
      );

      const result = await resolver.recentBattlesWithVerses(input);

      expect(
        MOCK_BATTLE_SERVICE.getRecentBattlesWithVerses,
      ).toHaveBeenCalledWith(MOCK_IDS.LEAGUE_ID, undefined);
      expect(result).toEqual(mockBattles);
    });

    it('should return recent battles with verses using custom limit', async () => {
      const mockBattles = [MOCK_BATTLE, MOCK_BATTLE_2];
      const input = { limit: 5 };
      MOCK_BATTLE_SERVICE.getRecentBattlesWithVerses.mockResolvedValue(
        mockBattles,
      );

      const result = await resolver.recentBattlesWithVerses(input);

      expect(
        MOCK_BATTLE_SERVICE.getRecentBattlesWithVerses,
      ).toHaveBeenCalledWith(undefined, 5);
      expect(result).toEqual(mockBattles);
    });

    it('should return recent battles with verses using both league filter and custom limit', async () => {
      const mockBattles = [MOCK_BATTLE];
      const input = { league: MOCK_IDS.LEAGUE_ID, limit: 10 };
      MOCK_BATTLE_SERVICE.getRecentBattlesWithVerses.mockResolvedValue(
        mockBattles,
      );

      const result = await resolver.recentBattlesWithVerses(input);

      expect(
        MOCK_BATTLE_SERVICE.getRecentBattlesWithVerses,
      ).toHaveBeenCalledWith(MOCK_IDS.LEAGUE_ID, 10);
      expect(result).toEqual(mockBattles);
    });

    it('should return empty array when no battles found', async () => {
      const input = { league: 'leg_nonexistent' };
      MOCK_BATTLE_SERVICE.getRecentBattlesWithVerses.mockResolvedValue([]);

      const result = await resolver.recentBattlesWithVerses(input);

      expect(
        MOCK_BATTLE_SERVICE.getRecentBattlesWithVerses,
      ).toHaveBeenCalledWith('leg_nonexistent', undefined);
      expect(result).toEqual([]);
    });
  });

  describe('Field Resolvers', () => {
    describe('createdBy', () => {
      it('should populate and return createdBy user', async () => {
        const user = { _id: MOCK_IDS.USER_ID, firstName: 'John' };
        const battleDocument = {
          ...MOCK_BATTLE,
          populate: jest.fn().mockImplementation(function () {
            this.createdBy = user;
            return Promise.resolve(this);
          }),
        };

        const result = await resolver.createdBy(battleDocument as any);

        expect(battleDocument.populate).toHaveBeenCalledWith({
          path: 'createdBy',
          model: 'User',
        });
        expect(result).toEqual(user);
      });

      it('should return null when createdBy is null', async () => {
        const battleDocument = {
          ...MOCK_BATTLE,
          populate: jest.fn().mockImplementation(function () {
            this.createdBy = null;
            return Promise.resolve(this);
          }),
        };

        const result = await resolver.createdBy(battleDocument as any);

        expect(battleDocument.populate).toHaveBeenCalledWith({
          path: 'createdBy',
          model: 'User',
        });
        expect(result).toBeNull();
      });
    });

    describe('updatedBy', () => {
      it('should populate and return updatedBy user', async () => {
        const user = { _id: MOCK_IDS.USER_ID_2, firstName: 'Jane' };
        const battleDocument = {
          ...MOCK_BATTLE,
          populate: jest.fn().mockImplementation(function () {
            this.updatedBy = user;
            return Promise.resolve(this);
          }),
        };

        const result = await resolver.updatedBy(battleDocument as any);

        expect(battleDocument.populate).toHaveBeenCalledWith({
          path: 'updatedBy',
          model: 'User',
        });
        expect(result).toEqual(user);
      });

      it('should return null when updatedBy is null', async () => {
        const battleDocument = {
          ...MOCK_BATTLE,
          populate: jest.fn().mockImplementation(function () {
            this.updatedBy = null;
            return Promise.resolve(this);
          }),
        };

        const result = await resolver.updatedBy(battleDocument as any);

        expect(battleDocument.populate).toHaveBeenCalledWith({
          path: 'updatedBy',
          model: 'User',
        });
        expect(result).toBeNull();
      });
    });

    describe('emcees', () => {
      it('should populate and return emcees', async () => {
        const emcees = [
          { _id: MOCK_IDS.EMCEE_ID, alias: 'Emcee 1' },
          { _id: MOCK_IDS.EMCEE_ID_2, alias: 'Emcee 2' },
        ];
        const battleDocument = {
          ...MOCK_BATTLE,
          populate: jest.fn().mockImplementation(function () {
            this.emcees = emcees;
            return Promise.resolve(this);
          }),
        };

        const result = await resolver.emcees(battleDocument as any);

        expect(battleDocument.populate).toHaveBeenCalledWith({
          path: 'emcees',
          model: 'Emcee',
        });
        expect(result).toEqual(emcees);
      });
    });

    describe('winners', () => {
      it('should populate and return winners', async () => {
        const winners = [{ _id: MOCK_IDS.EMCEE_ID, alias: 'Winner Emcee' }];
        const battleDocument = {
          ...MOCK_BATTLE,
          populate: jest.fn().mockImplementation(function () {
            this.winners = winners;
            return Promise.resolve(this);
          }),
        };

        const result = await resolver.winners(battleDocument as any);

        expect(battleDocument.populate).toHaveBeenCalledWith({
          path: 'winners',
          model: 'Emcee',
        });
        expect(result).toEqual(winners);
      });

      it('should return null when winners is null', async () => {
        const battleDocument = {
          ...MOCK_BATTLE,
          populate: jest.fn().mockImplementation(function () {
            this.winners = null;
            return Promise.resolve(this);
          }),
        };

        const result = await resolver.winners(battleDocument as any);

        expect(battleDocument.populate).toHaveBeenCalledWith({
          path: 'winners',
          model: 'Emcee',
        });
        expect(result).toBeNull();
      });
    });

    describe('event', () => {
      it('should populate and return event', async () => {
        const event = { _id: MOCK_IDS.EVENT_ID, name: 'Test Event' };
        const battleDocument = {
          ...MOCK_BATTLE,
          populate: jest.fn().mockImplementation(function () {
            this.event = event;
            return Promise.resolve(this);
          }),
        };

        const result = await resolver.event(battleDocument as any);

        expect(battleDocument.populate).toHaveBeenCalledWith({
          path: 'event',
          model: 'Event',
        });
        expect(result).toEqual(event);
      });
    });
  });
});
