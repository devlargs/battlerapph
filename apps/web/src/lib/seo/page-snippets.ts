import type {
  BattleDetail,
  BattlesSortOption,
  EmceeBattle,
  EmceeDetail,
  EmceesSortOption,
  EventBattleSummary,
  EventDetail,
  LeagueDetail,
  LeagueRef,
  LocationDetail,
  LocationEvent,
  TournamentEmcee,
  TournamentHit,
  YearBattle,
} from '@battlerapph/data'
import { formatIsoDate, stripHtml, truncate } from '@battlerapph/utils'
import { emceeLetterName, OTHER_LETTER } from '#/lib/emcee-letters'
import { SITE_NAME } from '#/lib/seo/head-tags'
import { listPageTitle } from '#/lib/seo/list-search'

export type Snippet = { title: string; description: string }

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

export function isoDay(value: string | null | undefined): string | undefined {
  const day = formatIsoDate(value)
  return day === '-' ? undefined : day
}

export function yearOf(value: string | null | undefined): number | undefined {
  const day = isoDay(value)
  return day ? Number(day.slice(0, 4)) : undefined
}

export function longDate(value: string | null | undefined): string | undefined {
  const day = isoDay(value)
  if (!day) return undefined
  const [year, month, date] = day.split('-').map(Number)
  return `${MONTHS[month - 1]} ${date}, ${year}`
}

function plural(count: number, word: string): string {
  return `${count.toLocaleString('en-US')} ${word}${count === 1 ? '' : 's'}`
}

function joinNames(names: string[]): string {
  return names.join(' & ')
}

export function mainLeague(battles: Pick<EmceeBattle, 'event'>[]): string | undefined {
  const counts = new Map<string, number>()
  for (const battle of battles) {
    const name = battle.event.league?.name
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1)
  }
  let best: { name: string; count: number } | undefined
  for (const [name, count] of counts) {
    if (!best || count > best.count) best = { name, count }
  }
  return best?.name
}

export function emceeLeagues(battles: Pick<EmceeBattle, 'event'>[]): LeagueRef[] {
  const leagues = new Map<string, LeagueRef>()
  for (const battle of battles) {
    const league = battle.event.league
    if (league) leagues.set(league._id, league)
  }
  return [...leagues.values()]
}

export function leagueSnippet(
  league: Pick<LeagueDetail, 'name' | 'about' | 'eventCount' | 'battleCount' | 'emceeCount'>,
): Snippet {
  const held = `${league.name} on Battle Rap PH: ${plural(league.eventCount, 'event')}, ${plural(league.battleCount, 'battle')} and ${plural(league.emceeCount, 'emcee')}, with full lyrics and transcripts.`
  const about = stripHtml(league.about ?? '').trim()

  return {
    title: `${league.name} Battles, Lyrics & Transcripts | ${SITE_NAME}`,
    description: truncate(about ? `${held} ${about}` : held, 300),
  }
}

export function emceeSnippet(
  emcee: Pick<EmceeDetail, 'alias' | 'wins' | 'losses' | 'shortDescription' | 'longDescription'>,
  battles: Pick<EmceeBattle, 'event'>[],
): Snippet {
  const league = mainLeague(battles)
  const summary = stripHtml(emcee.shortDescription ?? emcee.longDescription ?? '').trim()
  const record = `Record: ${plural(emcee.wins, 'win')}, ${emcee.losses} ${emcee.losses === 1 ? 'loss' : 'losses'}, with full battle lyrics and transcripts.`

  return {
    title: truncate(`${emcee.alias} | ${league ? `${league} ` : ''}Battles, Record & Lyrics`, 70),
    description: truncate(
      summary ? `${truncate(summary, 160)} ${record}` : `${emcee.alias} battle rap profile. ${record}`,
      300,
    ),
  }
}

export function judgedResult(
  battle: Pick<BattleDetail, 'winners' | 'judging'>,
): string | undefined {
  const winners = battle.winners ?? []
  if (!winners.length) return undefined
  const winnerIds = new Set(winners.map((winner) => winner._id))
  const judging = battle.judging ?? []
  const votesFor = judging.filter((entry) => entry.votedFor.some((id) => winnerIds.has(id))).length
  const score = judging.length && votesFor ? ` ${votesFor}-${judging.length - votesFor}` : ''
  return `${joinNames(winners.map((winner) => winner.alias))} won${score}.`
}

export function eventTitlePrefix(eventName: string, league: string | undefined): string {
  if (!league || eventName.toLowerCase().includes(league.toLowerCase())) return eventName
  return `${league} ${eventName}`
}

export function eventSnippet(
  event: Pick<EventDetail, 'name' | 'date' | 'league' | 'location'>,
  battles: Pick<EventBattleSummary, 'name'>[],
): Snippet {
  const league = event.league?.name
  const year = yearOf(event.date)
  const date = longDate(event.date)
  const place = event.location?.name
  const heldAt = [date ? ` on ${date}` : '', place ? ` at ${place}` : ''].join('')
  const card = battles.length
    ? ` with ${plural(battles.length, 'battle')}: ${battles.slice(0, 4).map((battle) => battle.name).join(', ')}${battles.length > 4 ? ' and more' : ''}.`
    : '.'

  return {
    title: truncate(
      `${eventTitlePrefix(event.name, league)}${year ? ` (${year})` : ''} | Battles & Lyrics`,
      70,
    ),
    description: truncate(
      `${event.name} was a ${league ? `${league} ` : ''}battle rap event${heldAt}${card} Full transcripts and lyrics on Battle Rap PH.`,
      300,
    ),
  }
}

export function venueSnippet(
  location: Pick<LocationDetail, 'name' | 'province' | 'region'>,
  events: Pick<LocationEvent, 'name' | 'date'>[],
): Snippet {
  const area = [location.province, location.region].filter(Boolean).join(', ')
  const years = events
    .map((event) => yearOf(event.date))
    .filter((year): year is number => year !== undefined)
  const first = years.length ? Math.min(...years) : undefined
  const last = years.length ? Math.max(...years) : undefined
  const span = first && last ? (first === last ? ` in ${first}` : ` from ${first} to ${last}`) : ''
  const latest = latestEvents(events, 3).map((event) => event.name)
  const counted = events.length
    ? `${plural(events.length, 'battle rap event')} held at ${location.name}${area ? `, ${area}` : ''}${span}${latest.length ? `, including ${latest.join(', ')}` : ''}.`
    : `Battle rap events held at ${location.name}${area ? `, ${area}` : ''}.`

  return {
    title: truncate(
      `${location.name}${location.province && location.province !== location.name ? `, ${location.province}` : ''} | Battle Rap Events`,
      70,
    ),
    description: truncate(`${counted} Browse the line-ups and full battle transcripts on Battle Rap PH.`, 300),
  }
}

export function latestEvents<T extends Pick<LocationEvent, 'date'>>(events: T[], limit: number): T[] {
  return [...events]
    .sort((a, b) => (isoDay(b.date) ?? '').localeCompare(isoDay(a.date) ?? ''))
    .slice(0, limit)
}

const TOURNAMENTS_FALLBACK =
  'Every league tournament in the Battle Rap PH archive, from Isabuhay down, with full brackets from the opening round to the champion.'

export function tournamentsDescription(hits: TournamentHit[] | undefined): string {
  if (!hits?.length) return TOURNAMENTS_FALLBACK
  const latest = hits.find((hit) => hit.isComplete && hit.champion?.length)
  const champion = latest
    ? ` ${latest.name} was won by ${joinNames(latest.champion!.map((emcee) => emcee.alias))}.`
    : ''
  return truncate(
    `${plural(hits.length, 'battle rap tournament')} in the Battle Rap PH archive, from Isabuhay down, with full brackets from the opening round to the champion.${champion}`,
    300,
  )
}

export function tournamentDescription(
  tournament: { name: string; size: number; league: { name: string } | null; isComplete: boolean },
  champion: Pick<TournamentEmcee, 'alias'>[] | null,
): string {
  const league = tournament.league?.name
  const won =
    tournament.isComplete && champion?.length
      ? ` Won by ${joinNames(champion.map((emcee) => emcee.alias))}.`
      : ''
  return truncate(
    `The full ${tournament.name} bracket${league ? `, a ${league} tournament` : ''}: ${tournament.size} emcees from the opening round to the champion, with every battle on Battle Rap PH.${won}`,
    300,
  )
}

const TRANSCRIPT_FEATURES = 'searchable lyrics, timestamps, rhyme breakdowns and annotations'

function pagePosition(page: number, lastPage?: number): string {
  if (page <= 1) return ''
  return ` Page ${page}${lastPage && page <= lastPage ? ` of ${lastPage}` : ''}.`
}

export function emceesSnippet(input: {
  sort: EmceesSortOption
  page: number
  letter: string
  lastPage?: number
  totalHits?: number
}): Snippet {
  const { sort, page, letter, lastPage, totalHits } = input
  const isMostViewed = !letter && sort === 'views_desc'
  const startingWith = letter ? ` starting with ${emceeLetterName(letter)}` : ''
  const count = totalHits
    ? `${plural(totalHits, 'emcee')}${startingWith}`
    : `Philippine battle rap emcees${startingWith}`
  const order = isMostViewed ? ', most viewed first,' : ''
  const title = letter
    ? `Battle Rap Emcees Starting With ${letter === OTHER_LETTER ? 'a Number or Symbol' : letter.toUpperCase()} | FlipTop Records`
    : isMostViewed
      ? 'Most Viewed Battle Rap Emcees | FlipTop Records & Lyrics'
      : 'Battle Rap Emcees | FlipTop Roster, Records & Lyrics'

  return {
    title: listPageTitle(title, page),
    description: `${count}${order} on Battle Rap PH, from FlipTop and the rest of Philippine battle rap, with records, battle counts and full battle lyrics.${pagePosition(page, lastPage)}`,
  }
}

export function battlesSnippet(input: {
  sort: BattlesSortOption
  page: number
  lastPage?: number
  totalHits?: number
}): Snippet {
  const { sort, page, lastPage, totalHits } = input
  const isLatest = sort === 'recent'
  const count = totalHits
    ? `${plural(totalHits, 'battle')} with full transcripts`
    : 'Every Philippine battle rap battle with a full transcript'
  const order = isLatest ? ', newest first,' : ''
  const position = pagePosition(page, lastPage)

  return {
    title: listPageTitle(
      isLatest
        ? 'Latest Battles | New Philippine Battle Rap Transcripts'
        : 'Battles | Every Philippine Battle Rap Transcript',
      page,
    ),
    description: `${count}${order} on Battle Rap PH: ${TRANSCRIPT_FEATURES}.${position}`,
  }
}

export function battleYearSnippet(year: number, battles: Pick<YearBattle, 'eventId'>[]): Snippet {
  const events = new Set(battles.map((battle) => battle.eventId)).size
  return {
    title: `${year} Battles | Philippine Battle Rap Transcripts`,
    description: `${plural(battles.length, 'battle')} from ${plural(events, 'event')} held in ${year}, with full transcripts on Battle Rap PH: ${TRANSCRIPT_FEATURES}.`,
  }
}
