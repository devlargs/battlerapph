import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EventModule } from '../event/event.module';
import { FileUploadModule } from '../file-upload/file-upload.module';
import { Location, LocationSchema } from './location.model';
import { LocationResolver } from './location.resolver';
import { LocationService } from './location.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Location.name, schema: LocationSchema },
    ]),
    FileUploadModule,
    EventModule,
  ],
  providers: [LocationService, LocationResolver],
  exports: [LocationService],
})
export class LocationModule {}
