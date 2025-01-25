import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Location, LocationSchema } from './location.model';
import { LocationService } from './location.service';
import { LocationResolver } from './location.resolver';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Location.name, schema: LocationSchema },
    ]),
  ],
  providers: [LocationService, LocationResolver],
})
export class LocationModule {}
