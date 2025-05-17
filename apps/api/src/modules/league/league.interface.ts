export interface ILeagueService {
  getById(_id: string, select?: string[]): Promise<any>;
}
