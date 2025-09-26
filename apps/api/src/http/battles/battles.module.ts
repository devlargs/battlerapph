import { Module } from '@nestjs/common';
import { BattleModule as GraphQLBattleModule } from '../../modules/battle/battle.module';
import { BattlesController } from './battles.controller';

@Module({
  imports: [GraphQLBattleModule],
  controllers: [BattlesController],
})
export class HttpBattleModule {}
