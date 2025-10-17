import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import {
  MOCK_CONFIG_SERVICE,
  MOCK_CONTEXT,
  MOCK_CREATE_LEAGUE_INPUT,
  MOCK_IDS,
  MOCK_LEAGUE,
  MOCK_LEAGUE_FILTER_INPUT,
  MOCK_LEAGUE_SERVICE,
  MOCK_UPDATE_LEAGUE_INPUT,
} from '../../../mocks';
import { LeagueResolver } from '../league.resolver';
import { LeagueService } from '../league.service';

describe('LeagueResolver', () => {
  let resolver: LeagueResolver;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LeagueResolver,
        {
          provide: LeagueService,
          useValue: MOCK_LEAGUE_SERVICE,
        },
        {
          provide: ConfigService,
          useValue: MOCK_CONFIG_SERVICE,
        },
      ],
    }).compile();

    resolver = module.get<LeagueResolver>(LeagueResolver);

    jest.clearAllMocks();
  });

  describe('league', () => {
    it('should return a league by id', async () => {
      const leagueId = MOCK_IDS.LEAGUE_ID;
      MOCK_LEAGUE_SERVICE.getById.mockResolvedValue(MOCK_LEAGUE);

      const result = await resolver.league(leagueId);

      expect(MOCK_LEAGUE_SERVICE.getById).toHaveBeenCalledWith(leagueId);
      expect(result).toEqual(MOCK_LEAGUE);
    });

    it('should return null when league not found', async () => {
      const leagueId = 'league_456';
      MOCK_LEAGUE_SERVICE.getById.mockResolvedValue(null);

      const result = await resolver.league(leagueId);

      expect(MOCK_LEAGUE_SERVICE.getById).toHaveBeenCalledWith(leagueId);
      expect(result).toBeNull();
    });
  });

  describe('leagues', () => {
    it('should return leagues list with filters', async () => {
      const mockConnection = {
        edges: [{ node: MOCK_LEAGUE }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };
      MOCK_LEAGUE_SERVICE.list.mockResolvedValue(mockConnection);

      const result = await resolver.leagues(MOCK_LEAGUE_FILTER_INPUT);

      expect(MOCK_LEAGUE_SERVICE.list).toHaveBeenCalledWith(
        MOCK_LEAGUE_FILTER_INPUT,
      );
      expect(result).toEqual(mockConnection);
    });

    it('should return leagues list without filters', async () => {
      const mockConnection = {
        edges: [{ node: MOCK_LEAGUE }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };
      MOCK_LEAGUE_SERVICE.list.mockResolvedValue(mockConnection);

      const result = await resolver.leagues();

      expect(MOCK_LEAGUE_SERVICE.list).toHaveBeenCalledWith(undefined);
      expect(result).toEqual(mockConnection);
    });
  });

  describe('createLeague', () => {
    it('should create a new league', async () => {
      const createdLeague = {
        ...MOCK_LEAGUE,
        ...MOCK_CREATE_LEAGUE_INPUT,
      };
      MOCK_LEAGUE_SERVICE.create.mockResolvedValue(createdLeague);

      const result = await resolver.createLeague(
        MOCK_CREATE_LEAGUE_INPUT,
        MOCK_CONTEXT,
      );

      expect(MOCK_LEAGUE_SERVICE.create).toHaveBeenCalledWith({
        ...MOCK_CREATE_LEAGUE_INPUT,
        createdBy: MOCK_IDS.USER_ID,
      });
      expect(result).toEqual(createdLeague);
    });
  });

  describe('deleteLeague', () => {
    it('should delete a league successfully', async () => {
      const leagueId = MOCK_IDS.LEAGUE_ID;
      MOCK_LEAGUE_SERVICE.delete.mockResolvedValue(true);

      const result = await resolver.deleteLeague(leagueId, MOCK_CONTEXT);

      expect(MOCK_LEAGUE_SERVICE.delete).toHaveBeenCalledWith(leagueId, 'user');
      expect(result).toBe(true);
    });

    it('should return false when league deletion fails', async () => {
      const leagueId = MOCK_IDS.LEAGUE_ID;
      MOCK_LEAGUE_SERVICE.delete.mockResolvedValue(false);

      const result = await resolver.deleteLeague(leagueId, MOCK_CONTEXT);

      expect(MOCK_LEAGUE_SERVICE.delete).toHaveBeenCalledWith(leagueId, 'user');
      expect(result).toBe(false);
    });
  });

  describe('updateLeague', () => {
    it('should update a league successfully', async () => {
      const leagueId = MOCK_IDS.LEAGUE_ID;
      const updatedLeague = {
        ...MOCK_LEAGUE,
        ...MOCK_UPDATE_LEAGUE_INPUT,
      };
      MOCK_LEAGUE_SERVICE.update.mockResolvedValue(updatedLeague);

      const result = await resolver.updateLeague(
        MOCK_UPDATE_LEAGUE_INPUT,
        leagueId,
        MOCK_CONTEXT,
      );

      expect(MOCK_LEAGUE_SERVICE.update).toHaveBeenCalledWith(
        { ...MOCK_UPDATE_LEAGUE_INPUT, updatedBy: MOCK_IDS.USER_ID },
        leagueId,
      );
      expect(result).toEqual(updatedLeague);
    });
  });

  describe('createdBy', () => {
    it('should populate and return createdBy user', async () => {
      const creator = { _id: MOCK_IDS.USER_ID, firstName: 'Creator' };
      const leagueDocument = {
        ...MOCK_LEAGUE,
        populate: jest.fn().mockImplementation(function () {
          this.createdBy = creator;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.createdBy(leagueDocument as any);

      expect(leagueDocument.populate).toHaveBeenCalledWith({
        path: 'createdBy',
        model: 'User',
      });
      expect(result).toEqual(creator);
    });

    it('should return null when createdBy is null', async () => {
      const leagueDocument = {
        ...MOCK_LEAGUE,
        populate: jest.fn().mockImplementation(function () {
          this.createdBy = null;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.createdBy(leagueDocument as any);

      expect(leagueDocument.populate).toHaveBeenCalledWith({
        path: 'createdBy',
        model: 'User',
      });
      expect(result).toBeNull();
    });
  });

  describe('updatedBy', () => {
    it('should populate and return updatedBy user', async () => {
      const updater = { _id: MOCK_IDS.USER_ID, firstName: 'Updater' };
      const leagueDocument = {
        ...MOCK_LEAGUE,
        populate: jest.fn().mockImplementation(function () {
          this.updatedBy = updater;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.updatedBy(leagueDocument as any);

      expect(leagueDocument.populate).toHaveBeenCalledWith({
        path: 'updatedBy',
        model: 'User',
      });
      expect(result).toEqual(updater);
    });

    it('should return null when updatedBy is null', async () => {
      const leagueDocument = {
        ...MOCK_LEAGUE,
        populate: jest.fn().mockImplementation(function () {
          this.updatedBy = null;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.updatedBy(leagueDocument as any);

      expect(leagueDocument.populate).toHaveBeenCalledWith({
        path: 'updatedBy',
        model: 'User',
      });
      expect(result).toBeNull();
    });
  });

  describe('founder', () => {
    it('should populate and return founder array', async () => {
      const founders = [
        { _id: 'fnd123', name: 'John Doe' },
        { _id: 'fnd456', name: 'Jane Smith' },
      ];
      const leagueDocument = {
        ...MOCK_LEAGUE,
        populate: jest.fn().mockImplementation(function () {
          this.founder = founders;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.founder(leagueDocument as any);

      expect(leagueDocument.populate).toHaveBeenCalledWith({
        path: 'founder',
        model: 'Founder',
      });
      expect(result).toEqual(founders);
    });

    it('should return empty array when founder is null', async () => {
      const leagueDocument = {
        ...MOCK_LEAGUE,
        populate: jest.fn().mockImplementation(function () {
          this.founder = null;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.founder(leagueDocument as any);

      expect(leagueDocument.populate).toHaveBeenCalledWith({
        path: 'founder',
        model: 'Founder',
      });
      expect(result).toEqual([]);
    });
  });

  describe('getLeagueBySlug', () => {
    it('should return a league by slug', async () => {
      const slug = 'test-league';
      MOCK_LEAGUE_SERVICE.getBySlug.mockResolvedValue(MOCK_LEAGUE);

      const result = await resolver.getLeagueBySlug(slug);

      expect(MOCK_LEAGUE_SERVICE.getBySlug).toHaveBeenCalledWith(slug);
      expect(result).toEqual(MOCK_LEAGUE);
    });

    it('should return null when league not found by slug', async () => {
      const slug = 'non-existent-league';
      MOCK_LEAGUE_SERVICE.getBySlug.mockResolvedValue(null);

      const result = await resolver.getLeagueBySlug(slug);

      expect(MOCK_LEAGUE_SERVICE.getBySlug).toHaveBeenCalledWith(slug);
      expect(result).toBeNull();
    });
  });
});
