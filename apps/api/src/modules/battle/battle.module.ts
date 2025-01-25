import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Battle, BattleSchema } from './battle.model';
import { BattleService } from './battle.service';
import { BattleResolver } from './battle.resolver';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Battle.name, schema: BattleSchema }]),
  ],
  providers: [BattleService, BattleResolver],
})
export class BattleModule {}
