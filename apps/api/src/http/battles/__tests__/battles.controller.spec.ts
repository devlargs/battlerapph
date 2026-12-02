import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Request } from 'express';
import { UpdateYoutubeViewsInput } from '../../../modules/battle/battle.input';
import { BattleService } from '../../../modules/battle/battle.service';
import { ResourceNotFoundError } from '../../../types/errors';
import { BattlesController } from '../battles.controller';

describe('BattlesController', () => {
  let controller: BattlesController;
  let mockBattleService: any;

  beforeEach(async () => {
    mockBattleService = {
      searchBattlesByVerse: jest.fn(),
      updateYoutubeViews: jest.fn(),
      getRelatedDataByYoutubeId: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [BattlesController],
      providers: [
        {
          provide: BattleService,
          useValue: mockBattleService,
        },
      ],
    }).compile();

    controller = module.get<BattlesController>(BattlesController);
    jest.clearAllMocks();
  });

  describe('getBattleByYoutubeId', () => {
    it('should return related battle data for a YouTube ID', async () => {
      const mockResponse = {
        battle: { _id: 'btl_1', name: 'Test Battle' },
        battleRecords: [],
      };
      mockBattleService.getRelatedDataByYoutubeId.mockResolvedValue(
        mockResponse,
      );

      const result = await controller.getBattleByYoutubeId('dQw4w9WgXcQ');

      expect(result).toEqual(mockResponse);
      expect(mockBattleService.getRelatedDataByYoutubeId).toHaveBeenCalledWith(
        'dQw4w9WgXcQ',
      );
    });

    it('should throw NotFoundException when battle is missing', async () => {
      mockBattleService.getRelatedDataByYoutubeId.mockRejectedValue(
        new ResourceNotFoundError('Battle not found for YouTube ID: missing'),
      );

      await expect(controller.getBattleByYoutubeId('missing')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('searchBattles', () => {
    it('should search battles by verse with IP tracking', async () => {
      const mockFilters = {
        verseSearch: 'test verse',
        page: 1,
        limit: 10,
      };
      const clientIp = '192.168.1.1';
      const mockResult = {
        edges: [],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: false,
          totalPages: 0,
          totalCount: 0,
          currentPage: 1,
        },
      };

      mockBattleService.searchBattlesByVerse.mockResolvedValue(mockResult);

      const result = await controller.searchBattles(mockFilters, clientIp);

      expect(result).toEqual(mockResult);
      expect(mockBattleService.searchBattlesByVerse).toHaveBeenCalledWith(
        mockFilters,
        clientIp,
      );
    });

    it('should handle search with unknown IP', async () => {
      const mockFilters = {
        verseSearch: 'test verse',
        page: 1,
        limit: 10,
      };
      const clientIp = 'unknown';
      const mockResult = {
        edges: [],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: false,
          totalPages: 0,
          totalCount: 0,
          currentPage: 1,
        },
      };

      mockBattleService.searchBattlesByVerse.mockResolvedValue(mockResult);

      const result = await controller.searchBattles(mockFilters, clientIp);

      expect(result).toEqual(mockResult);
      expect(mockBattleService.searchBattlesByVerse).toHaveBeenCalledWith(
        mockFilters,
        clientIp,
      );
    });
  });

  describe('updateYoutubeViews', () => {
    const mockInput: UpdateYoutubeViewsInput = {
      battleSlug: 'test-battle-slug',
    };

    const mockRequest = {
      ip: '192.168.1.1',
      connection: {
        remoteAddress: '192.168.1.2',
      },
      user: {
        _id: 'user123',
      },
    } as unknown as Request;

    it('should successfully update YouTube views', async () => {
      const clientIp = '192.168.1.1';
      const expectedResult = {
        success: true,
        message: 'YouTube views updated successfully',
      };

      mockBattleService.updateYoutubeViews.mockResolvedValue(expectedResult);

      const result = await controller.updateYoutubeViews(
        mockInput,
        mockRequest,
        clientIp,
      );

      expect(result).toEqual(expectedResult);
      expect(mockBattleService.updateYoutubeViews).toHaveBeenCalledWith(
        mockInput,
        'user123',
        clientIp,
      );
    });

    it('should handle different IP addresses from decorator', async () => {
      const clientIp = '192.168.1.2';
      const expectedResult = {
        success: true,
        message: 'YouTube views updated successfully',
      };

      mockBattleService.updateYoutubeViews.mockResolvedValue(expectedResult);

      const result = await controller.updateYoutubeViews(
        mockInput,
        mockRequest,
        clientIp,
      );

      expect(result).toEqual(expectedResult);
      expect(mockBattleService.updateYoutubeViews).toHaveBeenCalledWith(
        mockInput,
        'user123',
        clientIp,
      );
    });

    it('should use anonymous when user is not available', async () => {
      const requestWithoutUser = {
        ...mockRequest,
        user: undefined,
      } as unknown as Request;
      const clientIp = '192.168.1.1';

      const expectedResult = {
        success: true,
        message: 'YouTube views updated successfully',
      };

      mockBattleService.updateYoutubeViews.mockResolvedValue(expectedResult);

      const result = await controller.updateYoutubeViews(
        mockInput,
        requestWithoutUser,
        clientIp,
      );

      expect(result).toEqual(expectedResult);
      expect(mockBattleService.updateYoutubeViews).toHaveBeenCalledWith(
        mockInput,
        'anonymous',
        clientIp,
      );
    });

    it('should handle service errors', async () => {
      const clientIp = '192.168.1.1';
      const error = new Error('Service error');
      mockBattleService.updateYoutubeViews.mockRejectedValue(error);

      await expect(
        controller.updateYoutubeViews(mockInput, mockRequest, clientIp),
      ).rejects.toThrow('Service error');
    });
  });
});
