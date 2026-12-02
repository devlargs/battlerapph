import { Controller, Get } from '@nestjs/common';
import { StatsService } from './stats.service';
import { AllStatsResponse } from './stats.types';

@Controller('api/stats')
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get('all')
  async getAllStats(): Promise<AllStatsResponse> {
    return this.statsService.getAllStats();
  }
}
