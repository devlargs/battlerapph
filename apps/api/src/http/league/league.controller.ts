import { Controller, Get } from '@nestjs/common';
import { LeagueSelect } from '../../modules/league/league.model';
import { LeagueService } from '../../modules/league/league.service';

@Controller('api/leagues')
export class LeagueController {
  constructor(private readonly leagueService: LeagueService) {}

  @Get()
  async getAllLeagues(): Promise<LeagueSelect[]> {
    return this.leagueService.getAllLeagues();
  }
}
