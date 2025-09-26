import { Body, Controller, Post } from '@nestjs/common';
import { BattleFilterInput } from '../../modules/battle/battle.input';
import { BattleConnection } from '../../modules/battle/battle.resolver';
import { BattleService } from '../../modules/battle/battle.service';

@Controller('api/battles')
export class BattlesController {
  constructor(private readonly battleService: BattleService) {}

  @Post('searchVerse')
  async searchBattles(
    @Body() filters: BattleFilterInput,
  ): Promise<BattleConnection> {
    return this.battleService.searchBattlesByVerse(filters);
  }
}
