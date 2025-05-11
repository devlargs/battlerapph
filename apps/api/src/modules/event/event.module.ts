import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BattleModule } from '../battle/battle.module';

import { S3Module } from '../s3/s3.module';
import { Event, EventSchema } from './event.model';
import { EventResolver } from './event.resolver';
import { EventService } from './event.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Event.name, schema: EventSchema }]),
    forwardRef(() => BattleModule),
    S3Module,
  ],
  providers: [EventService, EventResolver],
  exports: [EventService],
})
export class EventModule {}
