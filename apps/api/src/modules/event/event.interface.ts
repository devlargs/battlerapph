export interface IEventService {
  leagueHasEvent(league: string): Promise<boolean>;
}
