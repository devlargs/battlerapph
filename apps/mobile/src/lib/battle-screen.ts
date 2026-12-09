export type BattleTab = 'battle' | 'lyrics';

const BATTLE_PATH = /^\/battles\/[^/]+(\/watch)?\/?$/;

export function isBattlePath(pathname: string): boolean {
  return BATTLE_PATH.test(pathname);
}

export function initialBattleTab(watch: boolean): BattleTab {
  return watch ? 'lyrics' : 'battle';
}
