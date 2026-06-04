import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CreateLineAnnotationDto } from '../../../modules/line-annotation/line-annotation.dto';
import { LineAnnotationService } from '../../../modules/line-annotation/line-annotation.service';
import { AnnotationsController } from '../annotations.controller';

describe('AnnotationsController', () => {
  let controller: AnnotationsController;

  const mockLineAnnotationService = {
    create: jest.fn(),
    getByYoutubeId: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AnnotationsController],
      providers: [
        {
          provide: LineAnnotationService,
          useValue: mockLineAnnotationService,
        },
      ],
    }).compile();

    controller = module.get(AnnotationsController);
    jest.clearAllMocks();
  });

  describe('createAnnotation', () => {
    it('should create an annotation for the authenticated user', async () => {
      const input: CreateLineAnnotationDto = {
        youtubeId: 'dQw4w9WgXcQ',
        lineUid: 'vln_1',
        start: 0,
        end: 5,
        body: 'Test annotation',
      };
      const req = { user: { id: 'usr_1' } };
      const created = { _id: 'ann_1', body: 'Test annotation' };

      mockLineAnnotationService.create.mockResolvedValue(created);

      const result = await controller.createAnnotation(input, req);

      expect(mockLineAnnotationService.create).toHaveBeenCalledWith(
        { ...input, createdBy: 'usr_1' },
        'usr_1',
      );
      expect(result).toEqual(created);
    });
  });

  describe('getAnnotationsByYoutubeId', () => {
    it('should return annotations for a YouTube ID', async () => {
      const response = { annotations: [{ _id: 'ann_1' }] };
      mockLineAnnotationService.getByYoutubeId.mockResolvedValue(response);

      const result = await controller.getAnnotationsByYoutubeId('dQw4w9WgXcQ');

      expect(result).toEqual(response);
      expect(mockLineAnnotationService.getByYoutubeId).toHaveBeenCalledWith(
        'dQw4w9WgXcQ',
      );
    });

    it('should propagate not found errors', async () => {
      mockLineAnnotationService.getByYoutubeId.mockRejectedValue(
        new NotFoundException('Battle not found'),
      );

      await expect(
        controller.getAnnotationsByYoutubeId('missing'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
