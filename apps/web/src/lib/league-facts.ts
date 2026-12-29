import type { LeagueDetail } from '@battlerapph/data'
import type { FactChoice } from '#/lib/event-facts'

const NOT_RECORDED = 'Not recorded'

function listedCount(count: number | null): string {
  return count === null ? 'Not counted right now' : `${count.toLocaleString('en-US')} in the archive`
}

export function leagueFactChoices(
  league: Pick<
    LeagueDetail,
    | 'name'
    | 'image'
    | 'about'
    | 'website'
    | 'facebook'
    | 'instagram'
    | 'twitter'
    | 'founderProfiles'
    | 'eventCount'
    | 'battleCount'
    | 'emceeCount'
  >,
  tournamentCount: number | null,
): FactChoice[] {
  return [
    { label: 'League name', listed: league.name || NOT_RECORDED },
    { label: 'Picture', listed: league.image ? 'Shown' : 'No picture' },
    { label: 'Description', listed: league.about || NOT_RECORDED },
    { label: 'Website', listed: league.website || NOT_RECORDED },
    { label: 'Facebook', listed: league.facebook || NOT_RECORDED },
    { label: 'Instagram', listed: league.instagram || NOT_RECORDED },
    { label: 'X', listed: league.twitter || NOT_RECORDED },
    {
      label: 'Founders',
      listed: league.founderProfiles.map((founder) => founder.alias).join(', ') || NOT_RECORDED,
    },
    { label: 'Events', listed: listedCount(league.eventCount) },
    { label: 'Battles', listed: listedCount(league.battleCount) },
    { label: 'Emcees', listed: listedCount(league.emceeCount) },
    { label: 'Tournaments', listed: listedCount(tournamentCount) },
  ]
}
