export interface ILeagueServiceHelpers {
  getById(_id: string, select?: string[]): Promise<any>;
}
