import { BadRequestException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Battle } from '../../battle/battle.model';
import { LineAnnotation } from '../line-annotation.model';
import { LineAnnotationService } from '../line-annotation.service';

describe('LineAnnotationService', () => {
  let service: LineAnnotationService;

  const mockBattle = {
    _id: 'btl_1',
    youtubeId: 'dQw4w9WgXcQ',
    verses: [
      {
        id: 1,
        uid: 'vln_1',
        timestamp: 0,
        speaker: 'Emcee A',
        text: 'Hello world',
      },
    ],
  };

  const mockAnnotationModel = {
    create: jest.fn(),
    find: jest.fn(),
  };

  const mockBattleModel = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LineAnnotationService,
        {
          provide: getModelToken(LineAnnotation.name),
          useValue: mockAnnotationModel,
        },
        {
          provide: getModelToken(Battle.name),
          useValue: mockBattleModel,
        },
      ],
    }).compile();

    service = module.get(LineAnnotationService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create an annotation for a valid verse line', async () => {
      mockBattleModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockBattle),
      });

      const saved = {
        _id: 'ann_1',
        battleId: 'btl_1',
        lineUid: 'vln_1',
        lineId: 1,
        start: 0,
        end: 5,
        body: 'Greeting reference',
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
        populate: jest.fn().mockResolvedValue({
          _id: 'ann_1',
          battleId: 'btl_1',
          lineUid: 'vln_1',
          lineId: 1,
          start: 0,
          end: 5,
          body: 'Greeting reference',
          createdAt: new Date('2026-01-01T00:00:00.000Z'),
          createdBy: {
            _id: 'usr_1',
            username: 'fan1',
            firstName: 'Fan',
            lastName: 'One',
          },
        }),
      };

      mockAnnotationModel.create.mockResolvedValue(saved);

      const result = await service.create(
        {
          youtubeId: 'dQw4w9WgXcQ',
          lineUid: 'vln_1',
          start: 0,
          end: 5,
          body: 'Greeting reference',
        },
        'usr_1',
      );

      expect(mockAnnotationModel.create).toHaveBeenCalledWith({
        battleId: 'btl_1',
        lineUid: 'vln_1',
        lineId: 1,
        start: 0,
        end: 5,
        body: 'Greeting reference',
        createdBy: 'usr_1',
      });
      expect(result.author.username).toBe('fan1');
      expect(result.lineId).toBe(1);
    });

    it('should throw when battle is missing', async () => {
      mockBattleModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(
        service.create(
          {
            youtubeId: 'missing',
            lineUid: 'vln_1',
            start: 0,
            end: 1,
            body: 'Test',
          },
          'usr_1',
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw when span exceeds line length', async () => {
      mockBattleModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockBattle),
      });

      await expect(
        service.create(
          {
            youtubeId: 'dQw4w9WgXcQ',
            lineUid: 'vln_1',
            start: 0,
            end: 99,
            body: 'Too long',
          },
          'usr_1',
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('getByYoutubeId', () => {
    it('should return annotations for a battle', async () => {
      mockBattleModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockBattle),
      });

      mockAnnotationModel.find.mockReturnValue({
        sort: jest.fn().mockReturnValue({
          populate: jest.fn().mockReturnValue({
            exec: jest.fn().mockResolvedValue([
              {
                _id: 'ann_1',
                battleId: 'btl_1',
                lineUid: 'vln_1',
                lineId: 1,
                start: 0,
                end: 5,
                body: 'Greeting reference',
                createdAt: new Date('2026-01-01T00:00:00.000Z'),
                createdBy: {
                  _id: 'usr_1',
                  username: 'fan1',
                  firstName: 'Fan',
                  lastName: 'One',
                },
              },
            ]),
          }),
        }),
      });

      const result = await service.getByYoutubeId('dQw4w9WgXcQ');

      expect(result.annotations).toHaveLength(1);
      expect(result.annotations[0].author.username).toBe('fan1');
    });
  });
});
