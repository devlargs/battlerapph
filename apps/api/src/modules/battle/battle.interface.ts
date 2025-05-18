export interface IBattleServiceHelpers {
  eventHasBattle(event: string): Promise<boolean>;
}
