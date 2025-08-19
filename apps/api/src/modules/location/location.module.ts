import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CommonModule } from '../common/common.module';
import { EventModule } from '../event/event.module';
import { S3Module } from '../s3/s3.module';
import { Location, LocationSchema } from './location.model';
import { LocationResolver } from './location.resolver';
import { LocationService } from './location.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Location.name, schema: LocationSchema },
    ]),
    forwardRef(() => EventModule),
    CommonModule,
    S3Module,
  ],
  providers: [LocationService, LocationResolver],
  exports: [LocationService],
})
export class LocationModule {}
