import { battleTypeLabel, formatShortDate, youtubeWatchUrl } from '@battlerapph/utils';
import type { Battle } from '@/api/battles';
import { battleLineup } from '@/utils/battleLineup';

type BattleFactsInput = Pick<
  Battle,
  'type' | 'promo' | 'event' | 'emcees' | 'winners' | 'youtubeId' | 'youtubeVideoUrls' | 'judging'
>;

function videoLinks(battle: BattleFactsInput): string[] {
  const links = [
    ...(battle.youtubeId ? [youtubeWatchUrl(battle.youtubeId)] : []),
    ...battle.youtubeVideoUrls,
  ];
  return [...new Set(links)];
}

function judgesSummary(battle: BattleFactsInput, judgeNames?: Map<string, string>): string {
  const aliases = new Map(battle.emcees.map((emcee) => [emcee.id, emcee.alias]));
  return battle.judging
    .map(({ judgeId, votedFor }) => {
      const votes = votedFor.map((id) => aliases.get(id) ?? 'an emcee not in this battle');
      return `${judgeNames?.get(judgeId) ?? 'Unknown judge'} (${votes.length ? `voted for ${votes.join(', ')}` : 'no vote'})`;
    })
    .join('\n');
}

export function battleFactsSummary(
  battle: BattleFactsInput,
  judgeNames?: Map<string, string>
): string {
  const lineup = battleLineup(
    battle.type,
    battle.emcees.map((emcee) => emcee.alias)
  );
  const winners = battle.winners.map((emcee) => emcee.alias).join(', ');
  const videos = videoLinks(battle);
  const date = battle.event?.date ? formatShortDate(battle.event.date) : '';
  const rows: Array<[string, string]> = [
    ['Format', battleTypeLabel(battle.type)],
    ['Promo battle', battle.promo ? 'Yes' : ''],
    ['League', battle.event?.league?.name ?? ''],
    ['Event', battle.event?.name ?? ''],
    ['Date', date === '-' ? '' : date],
    ['Emcees', lineup],
    ['Winner', winners || 'Not recorded'],
    ['Judges', judgesSummary(battle, judgeNames) || (battle.promo ? '' : 'Not recorded')],
    ['Video', videos.join('\n')],
  ];
  return rows
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`)
    .join('\n');
}
