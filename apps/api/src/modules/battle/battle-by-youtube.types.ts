import { BattleRecord } from '../battle-record/battle-record.model';
import { Emcee } from '../emcee/emcee.model';
import { Event } from '../event/event.model';
import { Battle } from './battle.model';
import { JudgingEntry } from './battle.type';

export type EmceeWithStats = Emcee & {
  wins: number;
  losses: number;
  winRate: number;
};

export type PopulatedBattleByYoutube = Omit<
  Battle,
  'judging' | 'emcees' | 'winners' | 'event'
> & {
  event: Event;
  emcees: EmceeWithStats[];
  winners: Emcee[];
  judging: JudgingEntry[];
};

export type BattleByYoutubeResponse = {
  battle: PopulatedBattleByYoutube;
  battleRecords: BattleRecord[];
};
