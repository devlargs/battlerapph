import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Put,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { BattleByYoutubeResponse } from '../../modules/battle/battle-by-youtube.types';
import {
  BattleFilterInput,
  UpdateYoutubeViewsInput,
} from '../../modules/battle/battle.input';
import { BattleConnection } from '../../modules/battle/battle.resolver';
import { BattleService } from '../../modules/battle/battle.service';
import { ClientIp } from '../../modules/common/ip';
import { ResourceNotFoundError } from '../../types/errors';

@Controller('api/battles')
export class BattlesController {
  constructor(private readonly battleService: BattleService) {}

  @Get('by-youtube/:youtubeId')
  async getBattleByYoutubeId(
    @Param('youtubeId') youtubeId: string,
  ): Promise<BattleByYoutubeResponse> {
    try {
      return await this.battleService.getRelatedDataByYoutubeId(youtubeId);
    } catch (error) {
      if (error instanceof ResourceNotFoundError) {
        throw new NotFoundException(error.message);
      }
      throw error;
    }
  }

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
    @ClientIp() clientIp: string,
  ): Promise<{ success: boolean; message: string }> {
    const updatedBy = (req as any).user?._id || 'anonymous';

    return this.battleService.updateYoutubeViews(input, updatedBy, clientIp);
  }
}
