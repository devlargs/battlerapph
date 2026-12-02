import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CommonModule } from '../common/common.module';
import { SiteSettings, SiteSettingsSchema } from './site-settings.model';
import { SiteSettingsResolver } from './site-settings.resolver';
import { SiteSettingsService } from './site-settings.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SiteSettings.name, schema: SiteSettingsSchema },
    ]),
    CommonModule,
  ],
  providers: [SiteSettingsService, SiteSettingsResolver],
  exports: [SiteSettingsService],
})
export class SiteSettingsModule {}
