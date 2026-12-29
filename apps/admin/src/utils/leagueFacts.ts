import type { League } from '@/api/leagues';

type LeagueFactsInput = Pick<
  League,
  | 'name'
  | 'about'
  | 'website'
  | 'facebook'
  | 'instagram'
  | 'twitter'
  | 'founders'
  | 'image'
  | 'imageSource'
>;

const NOT_RECORDED = 'Not recorded';

export function leagueFactsSummary(league: LeagueFactsInput): string {
  const rows: Array<[string, string]> = [
    ['League name', league.name],
    ['Picture', league.image || league.imageSource ? 'Yes' : 'No picture'],
    ['Description', league.about || NOT_RECORDED],
    ['Website', league.website || NOT_RECORDED],
    ['Facebook', league.facebook || NOT_RECORDED],
    ['Instagram', league.instagram || NOT_RECORDED],
    ['X', league.twitter || NOT_RECORDED],
    ['Founders', league.founders.map((founder) => founder.alias).join(', ') || NOT_RECORDED],
  ];
  return rows.map(([label, value]) => `${label}: ${value}`).join('\n');
}
