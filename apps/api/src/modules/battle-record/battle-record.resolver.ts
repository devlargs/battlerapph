import { Args, Query, Resolver } from '@nestjs/graphql';
import { BattleType } from '../battle/battle.enum';
import { BattleRecordService } from './battle-record.service';
import {
  EmceeLeagueStats,
  EmceeStats,
  EmceeTypeStats,
} from './battle-record.types';

@Resolver()
export class BattleRecordResolver {
  constructor(private readonly battleRecordService: BattleRecordService) {}

  @Query(() => EmceeStats, { name: 'emceeStats' })
  async emceeStats(@Args('participantId') participantId: string) {
    return this.battleRecordService.emceeStats(participantId);
  }

  @Query(() => EmceeLeagueStats, { name: 'emceeLeagueStats' })
  async emceeLeagueStats(
    @Args('participantId') participantId: string,
    @Args('leagueId') leagueId: string,
  ) {
    return this.battleRecordService.emceeLeagueStats(participantId, leagueId);
  }

  @Query(() => EmceeTypeStats, { name: 'emceeTypeStats' })
  async emceeTypeStats(
    @Args('participantId') participantId: string,
    @Args('type') type: BattleType,
  ) {
    return this.battleRecordService.emceeTypeStats(participantId, type);
  }
}
