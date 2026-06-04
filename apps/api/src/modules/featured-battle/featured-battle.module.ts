import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Battle, BattleSchema } from '../battle/battle.model';
import { CommonModule } from '../common/common.module';
import { FeaturedBattle, FeaturedBattleSchema } from './featured-battle.model';
import { FeaturedBattleResolver } from './featured-battle.resolver';
import { FeaturedBattleService } from './featured-battle.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: FeaturedBattle.name, schema: FeaturedBattleSchema },
      { name: Battle.name, schema: BattleSchema },
    ]),
    CommonModule,
  ],
  providers: [FeaturedBattleService, FeaturedBattleResolver],
  exports: [FeaturedBattleService],
})
export class FeaturedBattleModule {}
