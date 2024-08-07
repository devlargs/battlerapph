import { Module } from '@nestjs/common';
import { BattleResolver } from './battle.resolver';
import { BattleService } from './battle.service';

@Module({
  providers: [BattleResolver, BattleService],
})
export class BattleModule {}
