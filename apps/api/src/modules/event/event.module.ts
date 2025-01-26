import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Event, EventSchema } from './event.model';
import { EventService } from './event.service';
import { EventResolver } from './event.resolver';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Event.name, schema: EventSchema }]),
  ],
  providers: [EventService, EventResolver],
})
export class EventModule {}
