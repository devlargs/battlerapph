import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { League, LeagueSchema } from '../league/league.model';
import { BattleRecord, BattleRecordSchema } from './battle-record.model';
import { BattleRecordResolver } from './battle-record.resolver';
import { BattleRecordService } from './battle-record.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: BattleRecord.name, schema: BattleRecordSchema },
      { name: League.name, schema: LeagueSchema },
    ]),
  ],
  providers: [BattleRecordService, BattleRecordResolver],
  exports: [BattleRecordService],
})
export class BattleRecordModule {}
