import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import {
  MOCK_CREATE_EVENT_INPUT,
  MOCK_EVENT,
  MOCK_EVENT_2,
  MOCK_EVENT_FILTER_INPUT,
  MOCK_EVENT_MODEL,
  MOCK_EVENT_SELECT,
  MOCK_EVENT_SELECT_2,
  MOCK_IDS,
  MOCK_LEAGUE_SERVICE,
  MOCK_LOCATION_SERVICE,
  MOCK_ROLE_SERVICE,
  MOCK_S3_SERVICE,
  MOCK_UPDATE_EVENT_INPUT,
} from '../../../mocks';
import { MOCK_NAMES } from '../../../mocks/constants.mock';
import { ForbiddenError, ResourceNotFoundError } from '../../../types/errors';
import * as createUniqueDocumentUtil from '../../../utils/createUniqueDocument';
import { RoleService } from '../../common/role/role.service';
import { LocationService } from '../../location/location.service';
import { S3Service } from '../../s3/s3.service';
import { Event } from '../event.model';
import { EventService } from '../event.service';

describe('EventService', () => {
  let service: EventService;
  let mockBattleService: any;

  beforeEach(async () => {
    mockBattleService = {
      eventHasBattle: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventService,
        {
          provide: getModelToken(Event.name),
          useValue: MOCK_EVENT_MODEL,
        },
        {
          provide: S3Service,
          useValue: MOCK_S3_SERVICE,
        },
        {
          provide: 'LeagueServiceHelpers',
          useValue: MOCK_LEAGUE_SERVICE,
        },
        {
          provide: LocationService,
          useValue: MOCK_LOCATION_SERVICE,
        },
        {
          provide: 'BattleServiceHelpers',
          useValue: mockBattleService,
        },
        {
          provide: RoleService,
          useValue: MOCK_ROLE_SERVICE,
        },
      ],
    }).compile();

    service = module.get<EventService>(EventService);

    jest.clearAllMocks();
  });

  describe('create', () => {
    beforeEach(() => {
      jest
        .spyOn(createUniqueDocumentUtil, 'createUniqueDocument')
        .mockImplementation(async (...args) => {
          if (args[1].name === MOCK_NAMES.EVENT_NAME) {
            return {
              ...MOCK_EVENT,
              toObject: () => ({ ...MOCK_EVENT }),
            } as any;
          }
          throw new Error('Unexpected call');
        });
    });
    it('should create an event successfully', async () => {
      const league = { _id: MOCK_IDS.LEAGUE_ID };
      const location = { _id: MOCK_IDS.LOCATION_ID };
      const uploadResult = {
        image: MOCK_EVENT.image,
        imageBlurHash: MOCK_EVENT.imageBlurHash,
      };
      MOCK_LEAGUE_SERVICE.getById.mockResolvedValue(league);
      MOCK_LOCATION_SERVICE.getById.mockResolvedValue(location);
      MOCK_S3_SERVICE.uploadFileFromUrl.mockResolvedValue(uploadResult);
      const input = {
        ...MOCK_CREATE_EVENT_INPUT,
        image: undefined,
        imageBlurHash: undefined,
      };
      const result = await service.create(input);
      expect(MOCK_LEAGUE_SERVICE.getById).toHaveBeenCalledWith(input.league, [
        '_id',
      ]);
      expect(MOCK_LOCATION_SERVICE.getById).toHaveBeenCalledWith(
        input.location,
        ['_id'],
      );
      expect(MOCK_S3_SERVICE.uploadFileFromUrl).toHaveBeenCalledWith(
        input.imageSource,
        'event',
        input.name,
      );
      if (typeof result.toObject === 'function') {
        expect(result.toObject()).toEqual(MOCK_EVENT);
      } else {
        expect(result).toEqual(MOCK_EVENT);
      }
    });
    it('should create an event without image source', async () => {
      const league = { _id: MOCK_IDS.LEAGUE_ID };
      const location = { _id: MOCK_IDS.LOCATION_ID };
      const inputWithoutImage = {
        ...MOCK_CREATE_EVENT_INPUT,
        imageSource: undefined,
      };
      MOCK_LEAGUE_SERVICE.getById.mockResolvedValue(league);
      MOCK_LOCATION_SERVICE.getById.mockResolvedValue(location);
      const result = await service.create(inputWithoutImage);
      expect(MOCK_S3_SERVICE.uploadFileFromUrl).not.toHaveBeenCalled();
      if (typeof result.toObject === 'function') {
        expect(result.toObject()).toEqual(MOCK_EVENT);
      } else {
        expect(result).toEqual(MOCK_EVENT);
      }
    });
    it('should throw ResourceNotFoundError when league not found', async () => {
      MOCK_LEAGUE_SERVICE.getById.mockResolvedValue(null);
      await expect(service.create(MOCK_CREATE_EVENT_INPUT)).rejects.toThrow(
        ResourceNotFoundError,
      );
    });
    it('should throw ResourceNotFoundError when location not found', async () => {
      const league = { _id: MOCK_IDS.LEAGUE_ID };
      MOCK_LEAGUE_SERVICE.getById.mockResolvedValue(league);
      MOCK_LOCATION_SERVICE.getById.mockResolvedValue(null);
      await expect(service.create(MOCK_CREATE_EVENT_INPUT)).rejects.toThrow(
        ResourceNotFoundError,
      );
    });
  });

  describe('getById', () => {
    it('should return an event by id', async () => {
      const mockSelect = jest.fn().mockReturnThis();
      const mockSession = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue(MOCK_EVENT);

      MOCK_EVENT_MODEL.findById.mockReturnValue({
        select: mockSelect,
        session: mockSession,
        exec: mockExec,
      } as any);

      const result = await service.getById(MOCK_IDS.EVENT_ID);

      expect(MOCK_EVENT_MODEL.findById).toHaveBeenCalledWith(MOCK_IDS.EVENT_ID);
      expect(result).toEqual(MOCK_EVENT);
    });

    it('should return an event by id with select fields', async () => {
      const selectFields = ['name', 'location'];
      const mockSelect = jest.fn().mockReturnThis();
      const mockSession = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue(MOCK_EVENT);

      MOCK_EVENT_MODEL.findById.mockReturnValue({
        select: mockSelect,
        session: mockSession,
        exec: mockExec,
      } as any);

      const result = await service.getById(MOCK_IDS.EVENT_ID, selectFields);

      expect(MOCK_EVENT_MODEL.findById).toHaveBeenCalledWith(MOCK_IDS.EVENT_ID);
      expect(result).toEqual(MOCK_EVENT);
    });
  });

  describe('delete', () => {
    it('should delete an event successfully for superadmin', async () => {
      const eventWithImage = { ...MOCK_EVENT, image: 'test-image.jpg' };
      const mockSelect = jest.fn().mockReturnThis();
      const mockSession = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue(eventWithImage);

      MOCK_EVENT_MODEL.findById.mockReturnValue({
        select: mockSelect,
        session: mockSession,
        exec: mockExec,
      } as any);
      MOCK_ROLE_SERVICE.isSuperAdmin.mockResolvedValue(true);
      mockBattleService.eventHasBattle.mockResolvedValue(false);
      MOCK_EVENT_MODEL.deleteOne.mockResolvedValue({ deletedCount: 1 });
      MOCK_S3_SERVICE.deleteFile.mockResolvedValue(undefined);

      const result = await service.delete(MOCK_IDS.EVENT_ID, 'superadmin');

      expect(mockBattleService.eventHasBattle).toHaveBeenCalledWith(
        MOCK_IDS.EVENT_ID,
      );
      expect(MOCK_EVENT_MODEL.deleteOne).toHaveBeenCalledWith({
        _id: MOCK_IDS.EVENT_ID,
      });
      expect(MOCK_S3_SERVICE.deleteFile).toHaveBeenCalledWith(
        'event',
        'test-image.jpg',
      );
      expect(result).toBe(true);
    });

    it('should throw ForbiddenError for non-superadmin', async () => {
      const mockSelect = jest.fn().mockReturnThis();
      const mockSession = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue(MOCK_EVENT);

      MOCK_EVENT_MODEL.findById.mockReturnValue({
        select: mockSelect,
        session: mockSession,
        exec: mockExec,
      } as any);
      MOCK_ROLE_SERVICE.isSuperAdmin.mockResolvedValue(false);
      await expect(service.delete(MOCK_IDS.EVENT_ID, 'user')).rejects.toThrow(
        ForbiddenError,
      );
    });

    it('should throw ResourceNotFoundError when event not found', async () => {
      const mockSelect = jest.fn().mockReturnThis();
      const mockSession = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue(null);

      MOCK_EVENT_MODEL.findById.mockReturnValue({
        select: mockSelect,
        session: mockSession,
        exec: mockExec,
      } as any);

      await expect(
        service.delete(MOCK_IDS.EVENT_ID, 'superadmin'),
      ).rejects.toThrow(ResourceNotFoundError);
    });

    it('should throw error when event has associated battle', async () => {
      const eventWithImage = { ...MOCK_EVENT, image: 'test-image.jpg' };
      const mockSelect = jest.fn().mockReturnThis();
      const mockSession = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue(eventWithImage);

      MOCK_EVENT_MODEL.findById.mockReturnValue({
        select: mockSelect,
        session: mockSession,
        exec: mockExec,
      } as any);
      MOCK_ROLE_SERVICE.isSuperAdmin.mockResolvedValue(true);
      mockBattleService.eventHasBattle.mockResolvedValue(true);

      await expect(
        service.delete(MOCK_IDS.EVENT_ID, 'superadmin'),
      ).rejects.toThrow('Event is associated with a battle');
    });
  });

  describe('list', () => {
    it('should return paginated events list', async () => {
      const mockSort = jest.fn().mockReturnThis();
      const mockSkip = jest.fn().mockReturnThis();
      const mockLimit = jest.fn().mockReturnThis();
      const mockCollation = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue([MOCK_EVENT]);

      MOCK_EVENT_MODEL.find.mockReturnValue({
        sort: mockSort,
        skip: mockSkip,
        limit: mockLimit,
        collation: mockCollation,
        exec: mockExec,
      } as any);
      MOCK_EVENT_MODEL.countDocuments.mockResolvedValue(1);

      const result = await service.list(MOCK_EVENT_FILTER_INPUT);

      expect(MOCK_EVENT_MODEL.find).toHaveBeenCalledWith({
        name: { $regex: 'Test', $options: 'i' },
      });
      expect(result.edges).toEqual([{ node: MOCK_EVENT }]);
    });
  });

  describe('update', () => {
    it('should update an event successfully', async () => {
      const eventWithImage = {
        ...MOCK_EVENT,
        image: 'old-image.jpg',
        imageSource: 'old-source.jpg',
      };
      const updatedData = {
        ...MOCK_UPDATE_EVENT_INPUT,
        image: 'new-image.jpg',
        imageBlurHash: 'new-blur-hash',
        imageSource: 'new-source.jpg',
      };
      const updatedEvent = { ...MOCK_EVENT, ...updatedData };

      const mockSelect = jest.fn().mockReturnThis();
      const mockSession = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue(eventWithImage);

      MOCK_EVENT_MODEL.findById.mockReturnValue({
        select: mockSelect,
        session: mockSession,
        exec: mockExec,
      } as any);
      MOCK_S3_SERVICE.transformUpdateInput.mockResolvedValue(updatedData);
      MOCK_EVENT_MODEL.findOneAndUpdate.mockResolvedValue(updatedEvent);

      const result = await service.update(
        MOCK_UPDATE_EVENT_INPUT,
        MOCK_IDS.EVENT_ID,
      );

      expect(result).toEqual(updatedEvent);
    });

    it('should throw ResourceNotFoundError when event not found', async () => {
      const mockSelect = jest.fn().mockReturnThis();
      const mockSession = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue(null);

      MOCK_EVENT_MODEL.findById.mockReturnValue({
        select: mockSelect,
        session: mockSession,
        exec: mockExec,
      } as any);
      await expect(
        service.update(MOCK_UPDATE_EVENT_INPUT, MOCK_IDS.EVENT_ID),
      ).rejects.toThrow(ResourceNotFoundError);
    });

    it('should throw ResourceUpdateError when update fails', async () => {
      const eventWithImage = {
        ...MOCK_EVENT,
        image: 'old-image.jpg',
        imageSource: 'old-source.jpg',
      };
      const updatedData = {
        ...MOCK_UPDATE_EVENT_INPUT,
        image: 'new-image.jpg',
        imageBlurHash: 'new-blur-hash',
        imageSource: 'new-source.jpg',
      };
      const mockSelect = jest.fn().mockReturnThis();
      const mockSession = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue(eventWithImage);
      MOCK_EVENT_MODEL.findById.mockReturnValue({
        select: mockSelect,
        session: mockSession,
        exec: mockExec,
      } as any);
      MOCK_S3_SERVICE.transformUpdateInput.mockResolvedValue(updatedData);
      MOCK_EVENT_MODEL.findOneAndUpdate.mockRejectedValue(
        new Error('Update failed'),
      );
      await expect(
        service.update(MOCK_UPDATE_EVENT_INPUT, MOCK_IDS.EVENT_ID),
      ).rejects.toThrow(Error);
    });
  });

  describe('locationHasEvent', () => {
    it('should return true when location has events', async () => {
      MOCK_EVENT_MODEL.countDocuments.mockResolvedValue(2);

      const result = await service.locationHasEvent(MOCK_IDS.LOCATION_ID);

      expect(MOCK_EVENT_MODEL.countDocuments).toHaveBeenCalledWith({
        location: MOCK_IDS.LOCATION_ID,
      });
      expect(result).toBe(true);
    });

    it('should return false when location has no events', async () => {
      MOCK_EVENT_MODEL.countDocuments.mockResolvedValue(0);

      const result = await service.locationHasEvent(MOCK_IDS.LOCATION_ID);

      expect(result).toBe(false);
    });
  });

  describe('countDocuments', () => {
    it('should return total count without image filter', async () => {
      MOCK_EVENT_MODEL.countDocuments.mockResolvedValue(10);

      const result = await service.countDocuments();

      expect(MOCK_EVENT_MODEL.countDocuments).toHaveBeenCalledWith({});
      expect(result).toBe(10);
    });

    it('should return count with image filter', async () => {
      MOCK_EVENT_MODEL.countDocuments.mockResolvedValue(5);

      const result = await service.countDocuments(true);

      expect(MOCK_EVENT_MODEL.countDocuments).toHaveBeenCalledWith({
        image: { $exists: true, $nin: [null, ''] },
      });
      expect(result).toBe(5);
    });
  });

  describe('getEventBySlug', () => {
    it('should return an event by slug', async () => {
      MOCK_EVENT_MODEL.findOne.mockReturnValue({
        session: jest.fn(() => ({
          exec: jest.fn().mockResolvedValue(MOCK_EVENT),
        })),
        exec: jest.fn().mockResolvedValue(MOCK_EVENT),
      });

      const result = await service.getEventBySlug('test-event');

      expect(MOCK_EVENT_MODEL.findOne).toHaveBeenCalledWith({
        slug: 'test-event',
      });
      expect(result).toEqual(MOCK_EVENT);
    });

    it('should return null when event not found by slug', async () => {
      MOCK_EVENT_MODEL.findOne.mockReturnValue({
        session: jest.fn(() => ({
          exec: jest.fn().mockResolvedValue(null),
        })),
        exec: jest.fn().mockResolvedValue(null),
      });

      const result = await service.getEventBySlug('non-existent-event');

      expect(result).toBeNull();
    });
  });

  describe('leagueHasEvent', () => {
    it('should return true when league has events', async () => {
      MOCK_EVENT_MODEL.countDocuments.mockResolvedValue(3);

      const result = await service.leagueHasEvent(MOCK_IDS.LEAGUE_ID);

      expect(MOCK_EVENT_MODEL.countDocuments).toHaveBeenCalledWith({
        league: MOCK_IDS.LEAGUE_ID,
      });
      expect(result).toBe(true);
    });

    it('should return false when league has no events', async () => {
      MOCK_EVENT_MODEL.countDocuments.mockResolvedValue(0);

      const result = await service.leagueHasEvent(MOCK_IDS.LEAGUE_ID);

      expect(result).toBe(false);
    });
  });

  describe('getAllEvents', () => {
    it('should return all events sorted by name', async () => {
      const mockEvents = [MOCK_EVENT_SELECT, MOCK_EVENT_SELECT_2];
      const mockSelect = jest.fn().mockReturnThis();
      const mockCollation = jest.fn().mockReturnThis();
      const mockSort = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue(mockEvents);

      MOCK_EVENT_MODEL.find.mockReturnValue({
        select: mockSelect,
        collation: mockCollation,
        sort: mockSort,
        exec: mockExec,
      } as any);

      const result = await service.getAllEvents();

      expect(MOCK_EVENT_MODEL.find).toHaveBeenCalled();
      expect(result).toEqual(mockEvents);
    });
  });

  describe('getEventByLocation', () => {
    it('should return events by location', async () => {
      const mockEvents = [MOCK_EVENT, MOCK_EVENT_2];
      const mockCollation = jest.fn().mockReturnThis();
      const mockSort = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue(mockEvents);

      MOCK_EVENT_MODEL.find.mockReturnValue({
        collation: mockCollation,
        sort: mockSort,
        exec: mockExec,
      } as any);

      const result = await service.getEventByLocation(MOCK_IDS.LOCATION_ID);

      expect(MOCK_EVENT_MODEL.find).toHaveBeenCalledWith({
        location: MOCK_IDS.LOCATION_ID,
      });
      expect(result).toEqual(mockEvents);
    });
  });

  describe('getEventByLeague', () => {
    it('should return paginated events by league', async () => {
      const mockEvents = [MOCK_EVENT];
      const mockSort = jest.fn().mockReturnThis();
      const mockSkip = jest.fn().mockReturnThis();
      const mockLimit = jest.fn().mockReturnThis();
      const mockCollation = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue(mockEvents);

      MOCK_EVENT_MODEL.find.mockReturnValue({
        sort: mockSort,
        skip: mockSkip,
        limit: mockLimit,
        collation: mockCollation,
        exec: mockExec,
      } as any);
      MOCK_EVENT_MODEL.countDocuments.mockResolvedValue(1);

      const result = await service.getEventByLeague(
        MOCK_IDS.LEAGUE_ID,
        MOCK_EVENT_FILTER_INPUT,
      );

      expect(MOCK_EVENT_MODEL.find).toHaveBeenCalledWith({
        league: MOCK_IDS.LEAGUE_ID,
      });
      expect(MOCK_EVENT_MODEL.countDocuments).toHaveBeenCalledWith({
        league: MOCK_IDS.LEAGUE_ID,
      });
      expect(result).toBeDefined();
      expect(result.edges).toEqual([{ node: MOCK_EVENT }]);
    });

    it('should return paginated events by league without filters', async () => {
      const mockEvents = [MOCK_EVENT];
      const mockSort = jest.fn().mockReturnThis();
      const mockSkip = jest.fn().mockReturnThis();
      const mockLimit = jest.fn().mockReturnThis();
      const mockCollation = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue(mockEvents);

      MOCK_EVENT_MODEL.find.mockReturnValue({
        sort: mockSort,
        skip: mockSkip,
        limit: mockLimit,
        collation: mockCollation,
        exec: mockExec,
      } as any);
      MOCK_EVENT_MODEL.countDocuments.mockResolvedValue(1);

      const result = await service.getEventByLeague(MOCK_IDS.LEAGUE_ID, {});

      expect(result).toBeDefined();
      expect(result.edges).toEqual([{ node: MOCK_EVENT }]);
    });
  });
});
