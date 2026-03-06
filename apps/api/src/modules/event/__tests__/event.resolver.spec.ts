import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import {
  MOCK_CONFIG_SERVICE,
  MOCK_CONTEXT,
  MOCK_CREATE_EVENT_INPUT,
  MOCK_EVENT,
  MOCK_EVENT_2,
  MOCK_EVENT_FILTER_INPUT,
  MOCK_EVENT_SELECT,
  MOCK_EVENT_SELECT_2,
  MOCK_EVENT_SERVICE,
  MOCK_IDS,
  MOCK_UPDATE_EVENT_INPUT,
} from '../../../mocks';
import { EventResolver } from '../event.resolver';
import { EventService } from '../event.service';

describe('EventResolver', () => {
  let resolver: EventResolver;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventResolver,
        {
          provide: EventService,
          useValue: MOCK_EVENT_SERVICE,
        },
        {
          provide: ConfigService,
          useValue: MOCK_CONFIG_SERVICE,
        },
      ],
    }).compile();

    resolver = module.get<EventResolver>(EventResolver);

    jest.clearAllMocks();
  });

  describe('event', () => {
    it('should return an event by id', async () => {
      const eventId = MOCK_IDS.EVENT_ID;
      MOCK_EVENT_SERVICE.getById.mockResolvedValue(MOCK_EVENT);

      const result = await resolver.event(eventId as any);

      expect(MOCK_EVENT_SERVICE.getById).toHaveBeenCalledWith(eventId);
      expect(result).toEqual(MOCK_EVENT);
    });

    it('should return null when event not found', async () => {
      const eventId = MOCK_IDS.EVENT_ID_2;
      MOCK_EVENT_SERVICE.getById.mockResolvedValue(null);

      const result = await resolver.event(eventId as any);

      expect(MOCK_EVENT_SERVICE.getById).toHaveBeenCalledWith(eventId);
      expect(result).toBeNull();
    });
  });

  describe('events', () => {
    it('should return events list with filters', async () => {
      const mockConnection = {
        edges: [{ node: MOCK_EVENT }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };
      MOCK_EVENT_SERVICE.list.mockResolvedValue(mockConnection);

      const result = await resolver.events(MOCK_EVENT_FILTER_INPUT);

      expect(MOCK_EVENT_SERVICE.list).toHaveBeenCalledWith(
        MOCK_EVENT_FILTER_INPUT,
      );
      expect(result).toEqual(mockConnection);
    });

    it('should return events list without filters', async () => {
      const mockConnection = {
        edges: [{ node: MOCK_EVENT }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };
      MOCK_EVENT_SERVICE.list.mockResolvedValue(mockConnection);

      const result = await resolver.events();

      expect(MOCK_EVENT_SERVICE.list).toHaveBeenCalledWith(undefined);
      expect(result).toEqual(mockConnection);
    });
  });

  describe('getAllEvents', () => {
    it('should return all events', async () => {
      const mockEvents = [MOCK_EVENT_SELECT, MOCK_EVENT_SELECT_2];
      MOCK_EVENT_SERVICE.getAllEvents.mockResolvedValue(mockEvents);

      const result = await resolver.getAllEvents();

      expect(MOCK_EVENT_SERVICE.getAllEvents).toHaveBeenCalled();
      expect(result).toEqual(mockEvents);
    });
  });

  describe('createEvent', () => {
    it('should create a new event', async () => {
      const createdEvent = { ...MOCK_EVENT, ...MOCK_CREATE_EVENT_INPUT };
      MOCK_EVENT_SERVICE.create.mockResolvedValue(createdEvent);

      const result = await resolver.createEvent(
        MOCK_CREATE_EVENT_INPUT,
        MOCK_CONTEXT,
      );

      expect(MOCK_EVENT_SERVICE.create).toHaveBeenCalledWith({
        ...MOCK_CREATE_EVENT_INPUT,
        createdBy: MOCK_IDS.USER_ID,
      });
      expect(result).toEqual(createdEvent);
    });
  });

  describe('deleteEvent', () => {
    it('should delete an event successfully', async () => {
      const eventId = MOCK_IDS.EVENT_ID;
      MOCK_EVENT_SERVICE.delete.mockResolvedValue(true);

      const result = await resolver.deleteEvent(eventId, MOCK_CONTEXT);

      expect(MOCK_EVENT_SERVICE.delete).toHaveBeenCalledWith(eventId, 'user');
      expect(result).toBe(true);
    });

    it('should return false when event deletion fails', async () => {
      const eventId = MOCK_IDS.EVENT_ID;
      MOCK_EVENT_SERVICE.delete.mockResolvedValue(false);

      const result = await resolver.deleteEvent(eventId, MOCK_CONTEXT);

      expect(MOCK_EVENT_SERVICE.delete).toHaveBeenCalledWith(eventId, 'user');
      expect(result).toBe(false);
    });
  });

  describe('updateEvent', () => {
    it('should update an event successfully', async () => {
      const eventId = MOCK_IDS.EVENT_ID;
      const updatedEvent = { ...MOCK_EVENT, ...MOCK_UPDATE_EVENT_INPUT };
      MOCK_EVENT_SERVICE.update.mockResolvedValue(updatedEvent);

      const result = await resolver.updateEvent(
        MOCK_UPDATE_EVENT_INPUT,
        eventId,
        MOCK_CONTEXT,
      );

      expect(MOCK_EVENT_SERVICE.update).toHaveBeenCalledWith(
        { ...MOCK_UPDATE_EVENT_INPUT, updatedBy: MOCK_IDS.USER_ID_2 },
        eventId,
      );
      expect(result).toEqual(updatedEvent);
    });
  });

  describe('getEventBySlug', () => {
    it('should return an event by slug', async () => {
      const slug = 'test-event';
      MOCK_EVENT_SERVICE.getEventBySlug.mockResolvedValue(MOCK_EVENT);

      const result = await resolver.getEventBySlug(slug);

      expect(MOCK_EVENT_SERVICE.getEventBySlug).toHaveBeenCalledWith(slug);
      expect(result).toEqual(MOCK_EVENT);
    });

    it('should return null when event not found by slug', async () => {
      const slug = 'non-existent-event';
      MOCK_EVENT_SERVICE.getEventBySlug.mockResolvedValue(null);

      const result = await resolver.getEventBySlug(slug);

      expect(MOCK_EVENT_SERVICE.getEventBySlug).toHaveBeenCalledWith(slug);
      expect(result).toBeNull();
    });
  });

  describe('location', () => {
    it('should populate and return location', async () => {
      const location = { _id: MOCK_IDS.LOCATION_ID, name: 'Test Location' };
      const eventDocument = {
        ...MOCK_EVENT,
        populate: jest.fn().mockImplementation(function () {
          this.location = location;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.location(eventDocument as any);

      expect(eventDocument.populate).toHaveBeenCalledWith({
        path: 'location',
        model: 'Location',
      });
      expect(result).toEqual(location);
    });

    it('should return null when location is null', async () => {
      const eventDocument = {
        ...MOCK_EVENT,
        populate: jest.fn().mockImplementation(function () {
          this.location = null;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.location(eventDocument as any);

      expect(eventDocument.populate).toHaveBeenCalledWith({
        path: 'location',
        model: 'Location',
      });
      expect(result).toBeNull();
    });
  });

  describe('league', () => {
    it('should populate and return league', async () => {
      const league = { _id: MOCK_IDS.LEAGUE_ID, name: 'Test League' };
      const eventDocument = {
        ...MOCK_EVENT,
        populate: jest.fn().mockImplementation(function () {
          this.league = league;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.league(eventDocument as any);

      expect(eventDocument.populate).toHaveBeenCalledWith({
        path: 'league',
        model: 'League',
      });
      expect(result).toEqual(league);
    });

    it('should return null when league is null', async () => {
      const eventDocument = {
        ...MOCK_EVENT,
        populate: jest.fn().mockImplementation(function () {
          this.league = null;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.league(eventDocument as any);

      expect(eventDocument.populate).toHaveBeenCalledWith({
        path: 'league',
        model: 'League',
      });
      expect(result).toBeNull();
    });
  });

  describe('createdBy', () => {
    it('should populate and return createdBy user', async () => {
      const creator = { _id: MOCK_IDS.USER_ID, firstName: 'Creator' };
      const eventDocument = {
        ...MOCK_EVENT,
        populate: jest.fn().mockImplementation(function () {
          this.createdBy = creator;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.createdBy(eventDocument as any);

      expect(eventDocument.populate).toHaveBeenCalledWith({
        path: 'createdBy',
        model: 'User',
      });
      expect(result).toEqual(creator);
    });

    it('should return null when createdBy is null', async () => {
      const eventDocument = {
        ...MOCK_EVENT,
        populate: jest.fn().mockImplementation(function () {
          this.createdBy = null;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.createdBy(eventDocument as any);

      expect(eventDocument.populate).toHaveBeenCalledWith({
        path: 'createdBy',
        model: 'User',
      });
      expect(result).toBeNull();
    });
  });

  describe('updatedBy', () => {
    it('should populate and return updatedBy user', async () => {
      const updater = { _id: MOCK_IDS.USER_ID_2, firstName: 'Updater' };
      const eventDocument = {
        ...MOCK_EVENT,
        populate: jest.fn().mockImplementation(function () {
          this.updatedBy = updater;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.updatedBy(eventDocument as any);

      expect(eventDocument.populate).toHaveBeenCalledWith({
        path: 'updatedBy',
        model: 'User',
      });
      expect(result).toEqual(updater);
    });

    it('should return null when updatedBy is null', async () => {
      const eventDocument = {
        ...MOCK_EVENT,
        populate: jest.fn().mockImplementation(function () {
          this.updatedBy = null;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.updatedBy(eventDocument as any);

      expect(eventDocument.populate).toHaveBeenCalledWith({
        path: 'updatedBy',
        model: 'User',
      });
      expect(result).toBeNull();
    });
  });

  describe('getEventByLocation', () => {
    it('should return events by location', async () => {
      const locationId = MOCK_IDS.LOCATION_ID;
      const mockEvents = [MOCK_EVENT, MOCK_EVENT_2];
      MOCK_EVENT_SERVICE.getEventByLocation.mockResolvedValue(mockEvents);

      const result = await resolver.getEventByLocation(locationId);

      expect(MOCK_EVENT_SERVICE.getEventByLocation).toHaveBeenCalledWith(
        locationId,
      );
      expect(result).toEqual(mockEvents);
    });
  });

  describe('getEventByLeague', () => {
    it('should return events by league with filters', async () => {
      const leagueId = MOCK_IDS.LEAGUE_ID;
      const mockConnection = {
        edges: [{ node: MOCK_EVENT }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };
      MOCK_EVENT_SERVICE.getEventByLeague.mockResolvedValue(mockConnection);

      const result = await resolver.getEventByLeague(
        leagueId,
        MOCK_EVENT_FILTER_INPUT,
      );

      expect(MOCK_EVENT_SERVICE.getEventByLeague).toHaveBeenCalledWith(
        leagueId,
        MOCK_EVENT_FILTER_INPUT,
      );
      expect(result).toEqual(mockConnection);
    });

    it('should return events by league without filters', async () => {
      const leagueId = MOCK_IDS.LEAGUE_ID;
      const mockConnection = {
        edges: [{ node: MOCK_EVENT }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };
      MOCK_EVENT_SERVICE.getEventByLeague.mockResolvedValue(mockConnection);

      const result = await resolver.getEventByLeague(leagueId);

      expect(MOCK_EVENT_SERVICE.getEventByLeague).toHaveBeenCalledWith(
        leagueId,
        undefined,
      );
      expect(result).toEqual(mockConnection);
    });
  });
});
