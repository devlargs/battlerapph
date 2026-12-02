import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BattleModule } from '../battle/battle.module';
import { CommonModule } from '../common/common.module';
import { LeagueModule } from '../league/league.module';
import { LocationModule } from '../location/location.module';
import { S3Module } from '../s3/s3.module';
import { Event, EventSchema } from './event.model';
import { EventResolver } from './event.resolver';
import { EventService } from './event.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Event.name, schema: EventSchema }]),
    forwardRef(() => BattleModule),
    CommonModule,
    S3Module,
    forwardRef(() => LeagueModule),
    forwardRef(() => LocationModule),
  ],
  providers: [
    {
      provide: 'EventServiceHelpers',
      useClass: EventService,
    },
    EventService,
    EventResolver,
  ],
  exports: [EventService, 'EventServiceHelpers'],
})
export class EventModule {}
