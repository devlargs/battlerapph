import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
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
  ],
  providers: [LocationService, LocationResolver],
  exports: [LocationService],
})
export class LocationModule {}
