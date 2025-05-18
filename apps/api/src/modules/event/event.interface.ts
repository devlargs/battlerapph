export interface IEventServiceHelpers {
  leagueHasEvent(league: string): Promise<boolean>;
  locationHasEvent(location: string): Promise<boolean>;
}
