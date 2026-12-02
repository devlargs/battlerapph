import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Battle, BattleSchema } from '../battle/battle.model';
import { Emcee, EmceeSchema } from '../emcee/emcee.model';
import { Event, EventSchema } from '../event/event.model';
import { League, LeagueSchema } from '../league/league.model';
import {
  VerseGroupEntity,
  VerseGroupSchema,
} from '../verse-group/verse-group.model';
import {
  VerseReferenceEntity,
  VerseReferenceSchema,
} from './verse-reference.model';
import { VerseReferenceResolver } from './verse-reference.resolver';
import { VerseReferenceService } from './verse-reference.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: VerseReferenceEntity.name, schema: VerseReferenceSchema },
      { name: Emcee.name, schema: EmceeSchema },
      { name: Event.name, schema: EventSchema },
      { name: League.name, schema: LeagueSchema },
      { name: Battle.name, schema: BattleSchema },
      { name: VerseGroupEntity.name, schema: VerseGroupSchema },
    ]),
  ],
  providers: [VerseReferenceService, VerseReferenceResolver],
  exports: [VerseReferenceService, MongooseModule],
})
export class VerseReferenceModule {}
