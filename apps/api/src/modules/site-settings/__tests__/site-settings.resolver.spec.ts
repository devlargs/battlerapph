import { Test, TestingModule } from '@nestjs/testing';
import { GraphQLContext } from 'src/types/context';
import {
  SiteSettingFilterInput,
  UpdateSiteSettingInput,
} from '../site-settings.input';
import { SiteSettingsType } from '../site-settings.model';
import { SiteSettingsResolver } from '../site-settings.resolver';
import { SiteSettingsService } from '../site-settings.service';

const MOCK_SITE_SETTING = {
  _id: 'sts_123456',
  content: '<h1>Test Privacy Policy</h1>',
  type: SiteSettingsType.PRIVACY_POLICY,
  createdBy: 'usr_123',
  updatedBy: null,
  createdAt: new Date('2023-01-01'),
  updatedAt: new Date('2023-01-01'),
  populate: jest.fn().mockResolvedValue({
    createdBy: { _id: 'usr_123', emailAddress: 'test@example.com' },
    updatedBy: null,
  }),
};

const MOCK_SITE_SETTINGS_SERVICE = {
  getById: jest.fn(),
  list: jest.fn(),
  update: jest.fn(),
};

const MOCK_CONTEXT: GraphQLContext = {
  req: {
    user: {
      id: 'usr_123',
      email: 'test@example.com',
      role: 'admin',
    },
  },
} as any;

describe('SiteSettingsResolver', () => {
  let resolver: SiteSettingsResolver;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SiteSettingsResolver,
        {
          provide: SiteSettingsService,
          useValue: MOCK_SITE_SETTINGS_SERVICE,
        },
      ],
    }).compile();

    resolver = module.get<SiteSettingsResolver>(SiteSettingsResolver);

    jest.clearAllMocks();
  });

  describe('siteSetting', () => {
    it('should return a site setting by id', async () => {
      MOCK_SITE_SETTINGS_SERVICE.getById.mockResolvedValue(MOCK_SITE_SETTING);

      const result = await resolver.siteSetting('sts_123456');

      expect(MOCK_SITE_SETTINGS_SERVICE.getById).toHaveBeenCalledWith(
        'sts_123456',
      );
      expect(result).toEqual(MOCK_SITE_SETTING);
    });
  });

  describe('siteSettings', () => {
    it('should return all site settings', async () => {
      MOCK_SITE_SETTINGS_SERVICE.list.mockResolvedValue([MOCK_SITE_SETTING]);

      const filters: SiteSettingFilterInput = {
        type: SiteSettingsType.PRIVACY_POLICY,
      };
      const result = await resolver.siteSettings(filters);

      expect(MOCK_SITE_SETTINGS_SERVICE.list).toHaveBeenCalledWith(filters);
      expect(result).toEqual([MOCK_SITE_SETTING]);
    });

    it('should return site settings without filters', async () => {
      MOCK_SITE_SETTINGS_SERVICE.list.mockResolvedValue([MOCK_SITE_SETTING]);

      const result = await resolver.siteSettings();

      expect(MOCK_SITE_SETTINGS_SERVICE.list).toHaveBeenCalledWith(undefined);
      expect(result).toEqual([MOCK_SITE_SETTING]);
    });
  });

  describe('updateSiteSetting', () => {
    it('should update a site setting', async () => {
      const updateInput: UpdateSiteSettingInput = {
        content: '<h1>Updated Content</h1>',
        updatedBy: undefined,
      };

      const updatedSiteSetting = {
        ...MOCK_SITE_SETTING,
        content: updateInput.content,
        updatedBy: 'usr_123',
      };

      MOCK_SITE_SETTINGS_SERVICE.update.mockResolvedValue(updatedSiteSetting);

      const result = await resolver.updateSiteSetting(
        updateInput,
        'sts_123456',
        MOCK_CONTEXT,
      );

      expect(MOCK_SITE_SETTINGS_SERVICE.update).toHaveBeenCalledWith(
        { ...updateInput, updatedBy: 'usr_123' },
        'sts_123456',
      );
      expect(result).toEqual(updatedSiteSetting);
    });
  });

  describe('createdBy', () => {
    it('should resolve createdBy field', async () => {
      const mockPopulate = jest.fn().mockResolvedValue({
        createdBy: { _id: 'usr_123', emailAddress: 'test@example.com' },
      });

      const mockSiteSetting = {
        ...MOCK_SITE_SETTING,
        populate: mockPopulate,
        createdBy: { _id: 'usr_123', emailAddress: 'test@example.com' },
      } as any;

      const result = await resolver.createdBy(mockSiteSetting);

      expect(mockPopulate).toHaveBeenCalledWith({
        path: 'createdBy',
        model: 'User',
      });
      expect(result).toEqual({
        _id: 'usr_123',
        emailAddress: 'test@example.com',
      });
    });

    it('should return null when createdBy does not exist', async () => {
      const mockPopulate = jest.fn().mockResolvedValue({
        createdBy: null,
      });

      const mockSiteSetting = {
        ...MOCK_SITE_SETTING,
        populate: mockPopulate,
        createdBy: null,
      } as any;

      const result = await resolver.createdBy(mockSiteSetting);

      expect(result).toBeNull();
    });
  });

  describe('updatedBy', () => {
    it('should resolve updatedBy field', async () => {
      const mockPopulate = jest.fn().mockResolvedValue({
        updatedBy: { _id: 'usr_456', emailAddress: 'admin@example.com' },
      });

      const mockSiteSetting = {
        ...MOCK_SITE_SETTING,
        populate: mockPopulate,
        updatedBy: { _id: 'usr_456', emailAddress: 'admin@example.com' },
      } as any;

      const result = await resolver.updatedBy(mockSiteSetting);

      expect(mockPopulate).toHaveBeenCalledWith({
        path: 'updatedBy',
        model: 'User',
      });
      expect(result).toEqual({
        _id: 'usr_456',
        emailAddress: 'admin@example.com',
      });
    });

    it('should return null when updatedBy does not exist', async () => {
      const mockPopulate = jest.fn().mockResolvedValue({
        updatedBy: null,
      });

      const mockSiteSetting = {
        ...MOCK_SITE_SETTING,
        populate: mockPopulate,
        updatedBy: null,
      } as any;

      const result = await resolver.updatedBy(mockSiteSetting);

      expect(result).toBeNull();
    });
  });
});
