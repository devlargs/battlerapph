import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { ResourceNotFoundError, ResourceUpdateError } from 'src/types/errors';
import {
  SiteSettingFilterInput,
  UpdateSiteSettingInput,
} from '../site-settings.input';
import { SiteSettings, SiteSettingsType } from '../site-settings.model';
import { SiteSettingsService } from '../site-settings.service';

const MOCK_SITE_SETTING = {
  _id: 'sts_123456',
  content: '<h1>Test Privacy Policy</h1>',
  type: SiteSettingsType.PRIVACY_POLICY,
  createdBy: 'usr_123',
  updatedBy: null,
  createdAt: new Date('2023-01-01'),
  updatedAt: new Date('2023-01-01'),
};

const MOCK_QUERY = {
  where: jest.fn().mockReturnThis(),
  equals: jest.fn().mockReturnThis(),
  sort: jest.fn().mockReturnThis(),
  exec: jest.fn(),
};

const MOCK_SITE_SETTINGS_MODEL = {
  findById: jest.fn(),
  findOne: jest.fn(),
  find: jest.fn().mockReturnValue(MOCK_QUERY),
  findOneAndUpdate: jest.fn(),
  countDocuments: jest.fn(),
  insertMany: jest.fn(),
};

describe('SiteSettingsService', () => {
  let service: SiteSettingsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SiteSettingsService,
        {
          provide: getModelToken(SiteSettings.name),
          useValue: MOCK_SITE_SETTINGS_MODEL,
        },
      ],
    }).compile();

    service = module.get<SiteSettingsService>(SiteSettingsService);

    jest.clearAllMocks();
    MOCK_QUERY.where.mockReturnThis();
    MOCK_QUERY.equals.mockReturnThis();
    MOCK_QUERY.sort.mockReturnThis();
  });

  describe('onModuleInit', () => {
    it('should seed default settings when database is empty', async () => {
      MOCK_SITE_SETTINGS_MODEL.countDocuments.mockResolvedValue(0);
      MOCK_SITE_SETTINGS_MODEL.insertMany.mockResolvedValue([
        MOCK_SITE_SETTING,
      ]);

      const consoleLogSpy = jest
        .spyOn(console, 'log')
        .mockImplementation(() => {});

      await service.onModuleInit();

      expect(MOCK_SITE_SETTINGS_MODEL.countDocuments).toHaveBeenCalled();
      expect(MOCK_SITE_SETTINGS_MODEL.insertMany).toHaveBeenCalled();
      expect(consoleLogSpy).toHaveBeenCalledWith(
        'Seeding default site settings...',
      );
      expect(consoleLogSpy).toHaveBeenCalledWith(
        'Default site settings seeded successfully!',
      );

      consoleLogSpy.mockRestore();
    });

    it('should not seed when settings already exist', async () => {
      MOCK_SITE_SETTINGS_MODEL.countDocuments.mockResolvedValue(4);

      await service.onModuleInit();

      expect(MOCK_SITE_SETTINGS_MODEL.countDocuments).toHaveBeenCalled();
      expect(MOCK_SITE_SETTINGS_MODEL.insertMany).not.toHaveBeenCalled();
    });

    it('should handle seeding errors gracefully', async () => {
      MOCK_SITE_SETTINGS_MODEL.countDocuments.mockResolvedValue(0);
      MOCK_SITE_SETTINGS_MODEL.insertMany.mockRejectedValue(
        new Error('Database error'),
      );

      const consoleErrorSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      await service.onModuleInit();

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error seeding default site settings:',
        'Database error',
      );

      consoleErrorSpy.mockRestore();
    });
  });

  describe('getById', () => {
    it('should return site setting by id', async () => {
      const mockExec = jest.fn().mockResolvedValue(MOCK_SITE_SETTING);
      MOCK_SITE_SETTINGS_MODEL.findById.mockReturnValue({
        exec: mockExec,
      });

      const result = await service.getById('sts_123456');

      expect(MOCK_SITE_SETTINGS_MODEL.findById).toHaveBeenCalledWith(
        'sts_123456',
      );
      expect(result).toEqual(MOCK_SITE_SETTING);
    });

    it('should throw ResourceNotFoundError when site setting not found', async () => {
      const mockExec = jest.fn().mockResolvedValue(null);
      MOCK_SITE_SETTINGS_MODEL.findById.mockReturnValue({
        exec: mockExec,
      });

      await expect(service.getById('sts_invalid')).rejects.toThrow(
        ResourceNotFoundError,
      );
    });
  });

  describe('list', () => {
    it('should return all site settings without filters', async () => {
      MOCK_QUERY.exec.mockResolvedValue([MOCK_SITE_SETTING]);

      const result = await service.list();

      expect(MOCK_SITE_SETTINGS_MODEL.find).toHaveBeenCalled();
      expect(MOCK_QUERY.sort).toHaveBeenCalledWith({ type: 1 });
      expect(result).toEqual([MOCK_SITE_SETTING]);
    });

    it('should filter site settings by type', async () => {
      MOCK_QUERY.exec.mockResolvedValue([MOCK_SITE_SETTING]);

      const filters: SiteSettingFilterInput = {
        type: SiteSettingsType.PRIVACY_POLICY,
      };
      const result = await service.list(filters);

      expect(MOCK_SITE_SETTINGS_MODEL.find).toHaveBeenCalled();
      expect(MOCK_QUERY.where).toHaveBeenCalledWith('type');
      expect(MOCK_QUERY.equals).toHaveBeenCalledWith(
        SiteSettingsType.PRIVACY_POLICY,
      );
      expect(result).toEqual([MOCK_SITE_SETTING]);
    });

    it('should sort site settings by specified field', async () => {
      MOCK_QUERY.exec.mockResolvedValue([MOCK_SITE_SETTING]);

      const filters: SiteSettingFilterInput = {
        sortBy: 'createdAt',
        sortOrder: 'desc',
      };
      const result = await service.list(filters);

      expect(MOCK_SITE_SETTINGS_MODEL.find).toHaveBeenCalled();
      expect(MOCK_QUERY.sort).toHaveBeenCalledWith({ createdAt: -1 });
      expect(result).toEqual([MOCK_SITE_SETTING]);
    });
  });

  describe('update', () => {
    it('should update a site setting successfully', async () => {
      const updateInput: UpdateSiteSettingInput = {
        content: '<h1>Updated Content</h1>',
        updatedBy: 'usr_123',
      };

      const updatedSiteSetting = {
        ...MOCK_SITE_SETTING,
        content: updateInput.content,
        updatedBy: updateInput.updatedBy,
      };

      MOCK_SITE_SETTINGS_MODEL.findById.mockResolvedValue(MOCK_SITE_SETTING);
      MOCK_SITE_SETTINGS_MODEL.findOneAndUpdate.mockResolvedValue(
        updatedSiteSetting,
      );

      const result = await service.update(updateInput, 'sts_123456');

      expect(MOCK_SITE_SETTINGS_MODEL.findById).toHaveBeenCalledWith(
        'sts_123456',
      );
      expect(MOCK_SITE_SETTINGS_MODEL.findOneAndUpdate).toHaveBeenCalledWith(
        { _id: 'sts_123456' },
        updateInput,
        { new: true },
      );
      expect(result).toEqual(updatedSiteSetting);
    });

    it('should throw ResourceNotFoundError when site setting not found', async () => {
      MOCK_SITE_SETTINGS_MODEL.findById.mockResolvedValue(null);

      const updateInput: UpdateSiteSettingInput = {
        content: '<h1>Updated Content</h1>',
        updatedBy: 'usr_123',
      };

      await expect(service.update(updateInput, 'sts_invalid')).rejects.toThrow(
        ResourceNotFoundError,
      );
    });

    it('should throw ResourceUpdateError when update fails', async () => {
      MOCK_SITE_SETTINGS_MODEL.findById.mockResolvedValue(MOCK_SITE_SETTING);
      MOCK_SITE_SETTINGS_MODEL.findOneAndUpdate.mockRejectedValue(
        new Error('Update error'),
      );

      const updateInput: UpdateSiteSettingInput = {
        content: '<h1>Updated Content</h1>',
        updatedBy: 'usr_123',
      };

      await expect(service.update(updateInput, 'sts_123456')).rejects.toThrow(
        ResourceUpdateError,
      );
    });
  });

  describe('getByType', () => {
    it('should return site setting by type', async () => {
      const mockExec = jest.fn().mockResolvedValue(MOCK_SITE_SETTING);
      MOCK_SITE_SETTINGS_MODEL.findOne.mockReturnValue({
        exec: mockExec,
      });

      const result = await service.getByType(SiteSettingsType.PRIVACY_POLICY);

      expect(MOCK_SITE_SETTINGS_MODEL.findOne).toHaveBeenCalledWith({
        type: SiteSettingsType.PRIVACY_POLICY,
      });
      expect(result).toEqual(MOCK_SITE_SETTING);
    });

    it('should throw ResourceNotFoundError when type not found', async () => {
      const mockExec = jest.fn().mockResolvedValue(null);
      MOCK_SITE_SETTINGS_MODEL.findOne.mockReturnValue({
        exec: mockExec,
      });

      await expect(
        service.getByType(SiteSettingsType.PRIVACY_POLICY),
      ).rejects.toThrow(ResourceNotFoundError);
    });
  });
});
