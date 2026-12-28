import {
  getActiveLineIndex,
  getEffectiveActiveIndex,
  mapBattleDetailToLyricsData,
  type BattleDetail,
  type BattleLyricsVideo,
  type McFilter,
  type SpeakerMeta,
} from '@battlerapph/data';

export function lyricsVideoOf(battle: BattleDetail): BattleLyricsVideo | null {
  const data = mapBattleDetailToLyricsData({ ...battle, youtubeId: battle.youtubeId || 'none' });
  if (!data || data.video.lines.length === 0) return null;
  return data.video;
}

export function activeLineAt(
  video: BattleLyricsVideo,
  seconds: number,
  mcFilter: McFilter,
  speakerMeta: Map<string, SpeakerMeta>
): { activeIndex: number | null; effectiveIndex: number | null } {
  const activeIndex = getActiveLineIndex(video.lines, seconds);
  return {
    activeIndex,
    effectiveIndex: getEffectiveActiveIndex(video.lines, activeIndex, mcFilter, speakerMeta),
  };
}

export function battleHeading(battle: Pick<BattleDetail, 'name' | 'emcees'>): string {
  if (battle.emcees.length === 2) return `${battle.emcees[0]!.alias} vs ${battle.emcees[1]!.alias}`;
  return battle.name;
}

const RHYME_NAMES = ['red', 'blue', 'green', 'purple', 'cyan', 'orange', 'pink'];

export function rhymeColor(colorId: string, colors: Record<string, string>): string {
  const normalized = colorId.trim().toLowerCase();
  if (normalized.startsWith('#')) return colorId;
  if (RHYME_NAMES.includes(normalized)) return colors[`rhyme-${normalized}`] ?? colorId;
  return colorId;
}

export const TECHNIQUE_LABELS: Record<string, string> = {
  multi: 'Multi',
  'internal-rhyme': 'Internal rhyme',
  anagram: 'Anagram',
  palindrome: 'Palindrome',
  wordplay: 'Wordplay',
  'double-entendre': 'Double entendre',
  scheme: 'Scheme',
  alliteration: 'Alliteration',
  punchline: 'Punchline',
};
