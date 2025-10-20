import { HttpModule } from '@nestjs/axios';
import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule, getConnectionToken } from '@nestjs/mongoose';

import { BattleRecordModule } from '../battle-record/battle-record.module';
import { CommonModule } from '../common/common.module';
import { Emcee, EmceeSchema } from '../emcee/emcee.model';
import { Event, EventSchema } from '../event/event.model';
import { EventModule } from '../event/event.module';
import { Judge, JudgeSchema } from '../judge/judge.model';
import { JudgeModule } from '../judge/judge.module';
import { League, LeagueSchema } from '../league/league.model';
import { S3Module } from '../s3/s3.module';
import { Battle, BattleSchema } from './battle.model';
import { BattleResolver } from './battle.resolver';
import { BattleService } from './battle.service';
import { YoutubeViews, YoutubeViewsSchema } from './youtube-views.model';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Battle.name, schema: BattleSchema },
      { name: Emcee.name, schema: EmceeSchema },
      { name: Judge.name, schema: JudgeSchema },
      { name: Event.name, schema: EventSchema },
      { name: League.name, schema: LeagueSchema },
      { name: YoutubeViews.name, schema: YoutubeViewsSchema },
    ]),
    HttpModule,
    BattleRecordModule,
    CommonModule,
    forwardRef(() => EventModule),
    forwardRef(() => JudgeModule),
    S3Module,
  ],
  providers: [
    BattleService,
    BattleResolver,
    {
      provide: 'DATABASE_CONNECTION',
      useFactory: (connection) => connection,
      inject: [getConnectionToken()],
    },
    {
      provide: 'BattleServiceHelpers',
      useClass: BattleService,
    },
  ],
  exports: [
    BattleService,
    'BattleServiceHelpers',
    MongooseModule.forFeature([
      { name: Battle.name, schema: BattleSchema },
      { name: Event.name, schema: EventSchema },
      { name: League.name, schema: LeagueSchema },
    ]),
  ],
})
export class BattleModule { }
