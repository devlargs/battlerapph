import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Battle, BattleSchema } from '../../modules/battle/battle.model';
import { Emcee, EmceeSchema } from '../../modules/emcee/emcee.model';
import { Event, EventSchema } from '../../modules/event/event.model';
import { League, LeagueSchema } from '../../modules/league/league.model';
import {
  Location,
  LocationSchema,
} from '../../modules/location/location.model';
import { StatsController } from './stats.controller';
import { StatsService } from './stats.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Emcee.name, schema: EmceeSchema },
      { name: League.name, schema: LeagueSchema },
      { name: Location.name, schema: LocationSchema },
      { name: Event.name, schema: EventSchema },
      { name: Battle.name, schema: BattleSchema },
    ]),
  ],
  controllers: [StatsController],
  providers: [StatsService],
})
export class HttpStatsModule {}
