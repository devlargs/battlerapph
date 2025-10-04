import { Battle } from './battle.model';

export interface IBattleServiceHelpers {
  eventHasBattle(event: string): Promise<boolean>;
  getRecentBattlesWithVerses(
    league?: string,
    limit?: number,
  ): Promise<Battle[]>;
}
