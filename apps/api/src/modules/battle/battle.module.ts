import { HttpModule } from '@nestjs/axios';
import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule, getConnectionToken } from '@nestjs/mongoose';

import { BattleRecordModule } from '../battle-record/battle-record.module';
import { CommonModule } from '../common/common.module';
import { Emcee, EmceeSchema } from '../emcee/emcee.model';
import { Event, EventSchema } from '../event/event.model';
import { EventModule } from '../event/event.module';
import { Founder, FounderSchema } from '../founder/founder.model';
import { Judge, JudgeSchema } from '../judge/judge.model';
import { JudgeModule } from '../judge/judge.module';
import { League, LeagueSchema } from '../league/league.model';
import { Location, LocationSchema } from '../location/location.model';
import { Reppin, ReppinSchema } from '../reppin/reppin.model';
import { Technique, TechniqueSchema } from '../technique/technique.model';
import { User, UserSchema } from '../user/user.model';
import { S3Module } from '../s3/s3.module';
import { VerseGroupModule } from '../verse-group/verse-group.module';
import { VerseReferenceModule } from '../verse-reference/verse-reference.module';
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
      { name: Location.name, schema: LocationSchema },
      { name: Founder.name, schema: FounderSchema },
      { name: Reppin.name, schema: ReppinSchema },
      { name: Technique.name, schema: TechniqueSchema },
      { name: User.name, schema: UserSchema },
      { name: YoutubeViews.name, schema: YoutubeViewsSchema },
    ]),
    HttpModule,
    BattleRecordModule,
    CommonModule,
    forwardRef(() => EventModule),
    forwardRef(() => JudgeModule),
    S3Module,
    VerseGroupModule,
    VerseReferenceModule,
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
export class BattleModule {}
