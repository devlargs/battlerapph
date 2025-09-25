import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Battle, BattleSchema } from '../battle/battle.model';
import { CommonModule } from '../common/common.module';
import { Emcee, EmceeSchema } from '../emcee/emcee.model';
import { League, LeagueSchema } from '../league/league.model';
import { Location, LocationSchema } from '../location/location.model';
import { Feedback, FeedbackSchema } from './feedback.model';
import { FeedbackResolver } from './feedback.resolver';
import { FeedbackService } from './feedback.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Feedback.name, schema: FeedbackSchema },
      { name: Battle.name, schema: BattleSchema },
      { name: Emcee.name, schema: EmceeSchema },
      { name: League.name, schema: LeagueSchema },
      { name: Location.name, schema: LocationSchema },
    ]),
    CommonModule,
  ],
  providers: [FeedbackService, FeedbackResolver],
  exports: [FeedbackService],
})
export class FeedbackModule {}
