import { Test, TestingModule } from '@nestjs/testing';
import { Request } from 'express';
import { UpdateYoutubeViewsInput } from '../../../modules/battle/battle.input';
import { BattleService } from '../../../modules/battle/battle.service';
import { BattlesController } from '../battles.controller';

describe('BattlesController', () => {
  let controller: BattlesController;
  let mockBattleService: any;

  beforeEach(async () => {
    mockBattleService = {
      searchBattlesByVerse: jest.fn(),
      updateYoutubeViews: jest.fn(),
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
      const expectedResult = {
        success: true,
        message: 'YouTube views updated successfully',
      };

      mockBattleService.updateYoutubeViews.mockResolvedValue(expectedResult);

      const result = await controller.updateYoutubeViews(
        mockInput,
        mockRequest,
      );

      expect(result).toEqual(expectedResult);
      expect(mockBattleService.updateYoutubeViews).toHaveBeenCalledWith(
        mockInput,
        'user123',
        '192.168.1.1',
      );
    });

    it('should use connection.remoteAddress when ip is not available', async () => {
      const requestWithoutIp = {
        ...mockRequest,
        ip: undefined,
      } as unknown as Request;

      const expectedResult = {
        success: true,
        message: 'YouTube views updated successfully',
      };

      mockBattleService.updateYoutubeViews.mockResolvedValue(expectedResult);

      const result = await controller.updateYoutubeViews(
        mockInput,
        requestWithoutIp,
      );

      expect(result).toEqual(expectedResult);
      expect(mockBattleService.updateYoutubeViews).toHaveBeenCalledWith(
        mockInput,
        'user123',
        '192.168.1.2',
      );
    });

    it('should use anonymous when user is not available', async () => {
      const requestWithoutUser = {
        ...mockRequest,
        user: undefined,
      } as unknown as Request;

      const expectedResult = {
        success: true,
        message: 'YouTube views updated successfully',
      };

      mockBattleService.updateYoutubeViews.mockResolvedValue(expectedResult);

      const result = await controller.updateYoutubeViews(
        mockInput,
        requestWithoutUser,
      );

      expect(result).toEqual(expectedResult);
      expect(mockBattleService.updateYoutubeViews).toHaveBeenCalledWith(
        mockInput,
        'anonymous',
        '192.168.1.1',
      );
    });

    it('should handle service errors', async () => {
      const error = new Error('Service error');
      mockBattleService.updateYoutubeViews.mockRejectedValue(error);

      await expect(
        controller.updateYoutubeViews(mockInput, mockRequest),
      ).rejects.toThrow('Service error');
    });
  });
});
