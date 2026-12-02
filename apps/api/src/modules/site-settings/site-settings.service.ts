import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ResourceNotFoundError, ResourceUpdateError } from 'src/types/errors';
import {
  SiteSettingFilterInput,
  UpdateSiteSettingInput,
} from './site-settings.input';
import {
  SiteSettings,
  SiteSettingsDocument,
  SiteSettingsType,
} from './site-settings.model';

const DEFAULT_SITE_SETTINGS = [
  {
    type: SiteSettingsType.PRIVACY_POLICY,
    content: '',
  },
  {
    type: SiteSettingsType.TERMS_AND_CONDITIONS,
    content: '',
  },
  {
    type: SiteSettingsType.COPYRIGHT_DISCLAIMER,
    content: '',
  },
  {
    type: SiteSettingsType.ABOUT,
    content: '',
  },
];

@Injectable()
export class SiteSettingsService implements OnModuleInit {
  constructor(
    @InjectModel(SiteSettings.name)
    private siteSettingsModel: Model<SiteSettingsDocument>,
  ) {}

  async onModuleInit() {
    await this.seedDefaultSettings();
  }

  private async seedDefaultSettings() {
    try {
      const existingCount = await this.siteSettingsModel.countDocuments();

      if (existingCount === 0) {
        console.log('Seeding default site settings...');

        const settingsToCreate = DEFAULT_SITE_SETTINGS.map((setting) => ({
          ...setting,
          createdBy: null,
          updatedBy: null,
        }));

        await this.siteSettingsModel.insertMany(settingsToCreate);
        console.log('Default site settings seeded successfully!');
      }
    } catch (error) {
      console.error('Error seeding default site settings:', error.message);
      console.error('Full error:', error);
    }
  }

  async getById(_id: string) {
    const siteSetting = await this.siteSettingsModel.findById(_id).exec();
    if (!siteSetting) {
      throw new ResourceNotFoundError('Site setting not found');
    }
    return siteSetting;
  }

  async list(
    filters?: SiteSettingFilterInput,
  ): Promise<SiteSettingsDocument[]> {
    const query = this.siteSettingsModel.find();

    // Apply type filter if provided
    if (filters?.type) {
      query.where('type').equals(filters.type);
    }

    // Apply sorting
    if (filters?.sortBy) {
      const sortOrder = filters.sortOrder === 'desc' ? -1 : 1;
      query.sort({ [filters.sortBy]: sortOrder });
    } else {
      // Default sort by type ascending
      query.sort({ type: 1 });
    }

    return query.exec();
  }

  async update(input: UpdateSiteSettingInput, _id: string) {
    const siteSetting = await this.siteSettingsModel.findById(_id);

    if (!siteSetting) {
      throw new ResourceNotFoundError('Site setting not found');
    }

    try {
      return await this.siteSettingsModel.findOneAndUpdate({ _id }, input, {
        new: true,
      });
    } catch (error) {
      throw new ResourceUpdateError('Failed to update site setting');
    }
  }

  async getByType(type: SiteSettingsType) {
    const siteSetting = await this.siteSettingsModel.findOne({ type }).exec();
    if (!siteSetting) {
      throw new ResourceNotFoundError(
        `Site setting for type ${type} not found`,
      );
    }
    return siteSetting;
  }
}
