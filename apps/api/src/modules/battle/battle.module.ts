import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { BattleRecordModule } from '../battle-record/battle-record.module';
import { Battle, BattleSchema } from './battle.model';
import { BattleResolver } from './battle.resolver';
import { BattleService } from './battle.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Battle.name, schema: BattleSchema }]),
    BattleRecordModule,
  ],
  providers: [BattleService, BattleResolver],
  exports: [
    BattleService,
    MongooseModule.forFeature([{ name: Battle.name, schema: BattleSchema }]),
  ],
})
export class BattleModule {}
