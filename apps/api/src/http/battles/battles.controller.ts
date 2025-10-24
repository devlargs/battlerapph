import { Body, Controller, Post, Put, Req } from '@nestjs/common';
import { Request } from 'express';
import {
  BattleFilterInput,
  UpdateYoutubeViewsInput,
} from '../../modules/battle/battle.input';
import { BattleConnection } from '../../modules/battle/battle.resolver';
import { BattleService } from '../../modules/battle/battle.service';
import { ClientIp } from '../../modules/common/ip';

@Controller('api/battles')
export class BattlesController {
  constructor(private readonly battleService: BattleService) {}

  @Post('searchVerse')
  async searchBattles(
    @Body() filters: BattleFilterInput,
    @ClientIp() clientIp: string,
  ): Promise<BattleConnection> {
    return this.battleService.searchBattlesByVerse(filters, clientIp);
  }

  @Put('updateYoutubeViews')
  async updateYoutubeViews(
    @Body() input: UpdateYoutubeViewsInput,
    @Req() req: Request,
  ): Promise<{ success: boolean; message: string }> {
    const ipAddress = req.ip || req.connection.remoteAddress;
    const updatedBy = (req as any).user?._id || 'anonymous';

    return this.battleService.updateYoutubeViews(input, updatedBy, ipAddress);
  }
}
