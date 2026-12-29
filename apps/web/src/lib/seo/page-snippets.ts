import {
  emceeBattleOpponents,
  emceeMostFaced,
  formatOpponentAliases,
} from '@battlerapph/data'
import type {
  BattleDetail,
  BattlesSortOption,
  EmceeBattle,
  EmceeDetail,
  EmceesSortOption,
  EventBattleSummary,
  EventDetail,
  EventYear,
  LeagueDetail,
  LeagueListItem,
  LeagueRef,
  LocationDetail,
  LocationEvent,
  LocationListItem,
  TournamentDetail,
  TournamentEmcee,
  TournamentHit,
  YearBattle,
} from '@battlerapph/data'
import { judgesScore } from '#/lib/battle-outcomes'
import { formatIsoDate, stripHtml, truncate } from '@battlerapph/utils'
import { hasRecordedResult } from '#/lib/event-results'
import { emceeLetterName, OTHER_LETTER } from '#/lib/emcee-letters'
import { SITE_NAME, type SeoInput } from '#/lib/seo/head-tags'
import { imageSizeFromUrl } from '#/lib/seo/image-size'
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

export function plural(count: number, word: string): string {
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

const LEAGUES_FALLBACK =
  'Philippine battle rap leagues in the Battle Rap PH archive, with their events, battles, emcees and tournaments.'

export function leaguesDescription(
  leagues: Pick<LeagueListItem, 'name' | 'eventCount' | 'battleCount'>[] | undefined,
): string {
  if (!leagues?.length) return LEAGUES_FALLBACK
  const named = leagues
    .slice(0, 3)
    .map(
      (league) =>
        `${league.name} (${plural(league.eventCount, 'event')}, ${plural(league.battleCount, 'battle')})`,
    )
  return truncate(
    `${plural(leagues.length, 'Philippine battle rap league')} in the archive: ${named.join(', ')}. See the events, emcees, tournaments and most viewed battles of each one.`,
    300,
  )
}

type SummaryBattle = Pick<EmceeBattle, 'name' | 'type' | 'emcees' | 'winners' | 'event'>

const MAX_NAMED_OPPONENTS = 3

export function yearSpan(dates: (string | null | undefined)[]): string {
  return yearRange(dates.map(yearOf).filter((year): year is number => year !== undefined))
}

function yearRange(years: number[]): string {
  if (!years.length) return ''
  const first = Math.min(...years)
  const last = Math.max(...years)
  return first === last ? ` in ${first}` : ` from ${first} to ${last}`
}

function lossCount(losses: number): string {
  return `${losses} ${losses === 1 ? 'loss' : 'losses'}`
}

function battleSummary(battle: SummaryBattle, emceeId: string): string {
  const opponents = emceeBattleOpponents(battle, emceeId) ?? []
  const isNameable = opponents.length > 0 && opponents.length <= MAX_NAMED_OPPONENTS
  const matchup = isNameable ? `vs ${formatOpponentAliases(opponents)}` : battle.name
  const event = battle.event.name ? ` at ${battle.event.name}` : ''
  const date = longDate(battle.event.date)
  return `${matchup}${event}${date ? ` (${date})` : ''}`
}

export function emceeArchiveSummary(
  emcee: Pick<EmceeDetail, '_id' | 'alias' | 'wins' | 'losses'>,
  battles: SummaryBattle[],
): string {
  if (!battles.length) {
    return `${emcee.alias} is an emcee in the Battle Rap PH archive, with no battles recorded yet.`
  }
  const leagues = emceeLeagues(battles).map((league) => ({ alias: league.name }))
  const inLeagues = leagues.length ? ` in ${formatOpponentAliases(leagues)}` : ''
  const span = yearSpan(battles.map((battle) => battle.event.date))
  const record =
    emcee.wins + emcee.losses > 0
      ? `, with ${plural(emcee.wins, 'win')} and ${lossCount(emcee.losses)} in FlipTop 1v1s`
      : ''
  const [latest] = [...battles].sort((a, b) =>
    (isoDay(b.event.date) ?? '').localeCompare(isoDay(a.event.date) ?? ''),
  )

  return `${emcee.alias} has ${plural(battles.length, 'recorded battle')}${inLeagues}${span}${record}. Latest: ${battleSummary(latest, emcee._id)}.`
}

export function emceeDescription(
  emcee: Pick<
    EmceeDetail,
    '_id' | 'alias' | 'wins' | 'losses' | 'shortDescription' | 'longDescription'
  >,
  battles: SummaryBattle[],
): string {
  return (
    stripHtml(emcee.shortDescription ?? '').trim() ||
    stripHtml(emcee.longDescription ?? '').trim() ||
    emceeArchiveSummary(emcee, battles)
  )
}

export function emceeFullName(
  emcee: Pick<EmceeDetail, 'alias' | 'firstName' | 'lastName'>,
): string | undefined {
  const fullName = [emcee.firstName, emcee.lastName]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(' ')
  if (!fullName || fullName.toLowerCase() === emcee.alias.trim().toLowerCase()) return undefined
  return fullName
}

function realNameSentence(
  emcee: Pick<EmceeDetail, 'alias' | 'firstName' | 'lastName'>,
  description: string,
): string {
  const fullName = emceeFullName(emcee)
  if (!fullName || description.toLowerCase().includes(fullName.toLowerCase())) return ''
  return ` Real name: ${fullName}.`
}

const EMCEE_DESCRIPTION_LIMIT = 300
const MAX_NAMED_ACCOLADES = 3
const EMOJI = /\p{Extended_Pictographic}|\p{Emoji_Modifier}|\p{Regional_Indicator}|\p{Variation_Selector}|\u200D/gu

export function accoladeNames(accolades: string[] | null | undefined): string[] {
  return (accolades ?? [])
    .map((accolade) => accolade.replace(EMOJI, '').replace(/\s+/g, ' ').trim())
    .filter(Boolean)
}

function accoladeRank(name: string): number {
  if (/\bchampion$/i.test(name)) return 0
  if (/\bsemi-finalist$/i.test(name)) return 3
  if (/\bfinalist$/i.test(name)) return 2
  return 1
}

function withAccolades(
  intro: string,
  ending: string,
  accolades: string[] | null | undefined,
): string {
  const named = intro.toLowerCase()
  const names = accoladeNames(accolades)
    .filter((name) => !named.includes(name.toLowerCase()))
    .sort((a, b) => accoladeRank(a) - accoladeRank(b))
    .slice(0, MAX_NAMED_ACCOLADES)

  for (let count = names.length; count > 0; count -= 1) {
    const text = `${intro} Accolades: ${names.slice(0, count).join(', ')}.`
    if (text.length + ending.length <= EMCEE_DESCRIPTION_LIMIT) return text
  }
  return intro
}

function withOpponents(
  intro: string,
  ending: string,
  emceeId: string,
  battles: SummaryBattle[],
): string {
  const named = intro.toLowerCase()
  const opponents = emceeMostFaced(battles, emceeId, Infinity)
    .map(({ emcee }) => emcee)
    .filter(({ alias }) => !named.includes(alias.toLowerCase()))
    .slice(0, MAX_NAMED_OPPONENTS)

  for (let count = opponents.length; count > 0; count -= 1) {
    const text = `${intro} Battled ${formatOpponentAliases(opponents.slice(0, count))}.${ending}`
    if (text.length <= EMCEE_DESCRIPTION_LIMIT) return text
  }
  return truncate(`${intro}${ending}`, EMCEE_DESCRIPTION_LIMIT)
}

export function emceeSnippet(
  emcee: Pick<
    EmceeDetail,
    | '_id'
    | 'alias'
    | 'firstName'
    | 'lastName'
    | 'wins'
    | 'losses'
    | 'shortDescription'
    | 'longDescription'
  > &
    Partial<Pick<EmceeDetail, 'accolades'>>,
  battles: SummaryBattle[],
): Snippet {
  const league = mainLeague(battles)
  const hasBio = Boolean(
    stripHtml(emcee.shortDescription ?? '').trim() || stripHtml(emcee.longDescription ?? '').trim(),
  )
  const description = emceeDescription(emcee, battles)
  const record = ` Record: ${plural(emcee.wins, 'win')}, ${lossCount(emcee.losses)}, with full battle lyrics and transcripts.`
  const lyrics = battles.length ? ' Full battle lyrics and transcripts.' : ''
  const ending = hasBio ? record : lyrics
  const intro = `${hasBio ? truncate(description, 160) : description}${realNameSentence(emcee, description)}`

  return {
    title: truncate(`${emcee.alias} | ${league ? `${league} ` : ''}Battles, Record & Lyrics`, 70),
    description: withOpponents(
      withAccolades(intro, ending, emcee.accolades),
      ending,
      emcee._id,
      battles,
    ),
  }
}

export function judgedResult(
  battle: Pick<BattleDetail, 'winners' | 'judging'>,
): string | undefined {
  const winners = battle.winners ?? []
  if (!winners.length) return undefined
  const score = judgesScore(winners, battle.judging)
  return `${joinNames(winners.map((winner) => winner.alias))} won${score ? ` ${score}` : ''}.`
}

export function eventTitlePrefix(eventName: string, league: string | undefined): string {
  if (!league || eventName.toLowerCase().includes(league.toLowerCase())) return eventName
  return `${league} ${eventName}`
}

const EVENT_TITLE_LIMIT = 70

function eventTitle(name: string, league: string | undefined, year: number | undefined, hasResults: boolean): string {
  const held = year ? ` (${year})` : ''
  const full = `${eventTitlePrefix(name, league)}${held}`
  const candidates = [
    `${full}: ${hasResults ? 'Lineup, Results & Lyrics' : 'Lineup & Lyrics'}`,
    `${full}: ${hasResults ? 'Results' : 'Lineup'}`,
    full,
    `${name}${held}`,
  ]
  return (
    candidates.find((title) => title.length <= EVENT_TITLE_LIMIT) ??
    `${truncate(name, EVENT_TITLE_LIMIT - held.length)}${held}`
  )
}

export function eventSnippet(
  event: Pick<EventDetail, 'name' | 'date' | 'league' | 'location'>,
  battles: Pick<EventBattleSummary, 'name' | 'emcees' | 'winners'>[],
): Snippet {
  const league = event.league?.name
  const hasResults = battles.some(hasRecordedResult)
  const date = longDate(event.date)
  const place = event.location?.name
  const heldAt = [date ? ` on ${date}` : '', place ? ` at ${place}` : ''].join('')
  const card = battles.length
    ? ` with ${plural(battles.length, 'battle')}: ${battles.slice(0, 4).map((battle) => battle.name).join(', ')}${battles.length > 4 ? ' and more' : ''}.`
    : '.'

  return {
    title: eventTitle(event.name, league, yearOf(event.date), hasResults),
    description: truncate(
      `${event.name} was a ${league ? `${league} ` : ''}battle rap event${heldAt}${card} ${hasResults ? 'Results, full' : 'Full'} transcripts and lyrics on Battle Rap PH.`,
      300,
    ),
  }
}

export function venueSnippet(
  location: Pick<LocationDetail, 'name' | 'province' | 'region'>,
  events: Pick<LocationEvent, 'name' | 'date'>[],
): Snippet {
  const area = [location.province, location.region].filter(Boolean).join(', ')
  const span = yearSpan(events.map((event) => event.date))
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

const VENUES_FALLBACK =
  'The venues that have hosted FlipTop and Philippine battle rap events, with the address of each one and every event held there.'

export function venuesDescription(
  locations: Pick<LocationListItem, 'name' | 'province' | 'region' | 'eventCount'>[] | undefined,
  totalCount = locations?.length ?? 0,
): string {
  if (!locations?.length) return VENUES_FALLBACK
  const regions = new Set(locations.map((location) => location.region).filter(Boolean)).size
  const across = regions ? ` across ${plural(regions, 'region')}` : ''
  const ranked = locations
    .filter((location) => location.eventCount > 0)
    .sort((a, b) => b.eventCount - a.eventCount)
  const [top] = ranked
  const elsewhere = ranked.find((location) => location.region && location.region !== top.region)
  const place = (location: (typeof ranked)[number]) =>
    `${location.name}${location.province ? ` in ${location.province}` : ''} (${plural(location.eventCount, 'event')})`
  const span = top
    ? elsewhere
      ? `, from ${place(top)} to ${place(elsewhere)}`
      : `, led by ${place(top)}`
    : ''
  return truncate(
    `${plural(totalCount, 'venue')}${across} that ${totalCount === 1 ? 'has' : 'have'} hosted FlipTop and Philippine battle rap events${span}. See every event held at each one.`,
    300,
  )
}

export function latestEvents<T extends Pick<LocationEvent, 'date'>>(events: T[], limit: number): T[] {
  return [...events]
    .sort((a, b) => (isoDay(b.date) ?? '').localeCompare(isoDay(a.date) ?? ''))
    .slice(0, limit)
}

const TOURNAMENTS_FALLBACK =
  'Philippine battle rap tournaments in the Battle Rap PH archive, with full brackets from the opening round to the champion.'

const TOURNAMENTS_TITLE_MAX = 65

function listNames(names: string[], and: string): string {
  if (names.length < 2) return names.join('')
  return `${names.slice(0, -1).join(', ')} ${and} ${names[names.length - 1]}`
}

export function tournamentSeries(hits: Pick<TournamentHit, 'name'>[]): string[] {
  const names = hits.map((hit) => hit.name.replace(/\s*\b(?:19|20)\d{2}\b\s*$/, '').trim() || hit.name)
  return [...new Set(names)]
}

function sharedLeague(hits: Pick<TournamentHit, 'leagueName'>[]): string | null {
  const league = hits[0]?.leagueName
  return league && hits.every((hit) => hit.leagueName === league) ? league : null
}

export function tournamentYear(
  hit: Pick<TournamentHit, 'yearCommenced' | 'endDate'>,
): number | undefined {
  return hit.yearCommenced ?? yearOf(hit.endDate)
}

export function tournamentsTitle(hits: TournamentHit[] | undefined): string {
  const title = (subject: string) => `Tournaments | ${subject} Brackets & Champions`
  if (!hits?.length) return title('Battle Rap')
  const league = sharedLeague(hits)
  const named = title(`${league ? `${league} ` : ''}${listNames(tournamentSeries(hits), '&')}`)
  return named.length <= TOURNAMENTS_TITLE_MAX ? named : title(league ?? 'Battle Rap')
}

export function tournamentsDescription(hits: TournamentHit[] | undefined): string {
  if (!hits?.length) return TOURNAMENTS_FALLBACK
  const league = sharedLeague(hits)
  const years = hits.map(tournamentYear).filter((year) => year !== undefined)
  const first = Math.min(...years)
  const last = Math.max(...years)
  const span = years.length ? ` (${first === last ? first : `${first} to ${last}`})` : ''
  const latest = hits.find((hit) => hit.champion?.length)
  const champion = latest?.champion
    ? ` ${latest.name} was won by ${joinNames(latest.champion.map((emcee) => emcee.alias))}.`
    : ''
  return truncate(
    `${plural(hits.length, `${league ? `${league} ` : ''}${listNames(tournamentSeries(hits), 'and')} battle rap tournament`)}${span}, with every champion, runner-up and full bracket.${champion}`,
    300,
  )
}

export function tournamentsShareImage(
  hits: Pick<TournamentHit, 'image'>[] | undefined,
): Pick<SeoInput, 'imageUrl' | 'imageSize'> {
  for (const { image } of hits ?? []) {
    const imageSize = imageSizeFromUrl(image)
    if (image && imageSize && imageSize.width >= 600 && imageSize.height >= 315) {
      return { imageUrl: image, imageSize }
    }
  }
  return {}
}

const TOURNAMENT_TITLE_LIMIT = 70

export function tournamentTitle(
  tournament: Pick<TournamentDetail, 'name' | 'league' | 'matches'>,
  hasChampion: boolean,
): string {
  const full = eventTitlePrefix(tournament.name, tournament.league?.name)
  const isStarted = tournament.matches.some((match) => match.winnerSide)
  const endings = hasChampion
    ? ['Bracket, Results & Champion', 'Bracket & Champion', 'Bracket']
    : isStarted
      ? ['Bracket & Results', 'Bracket']
      : ['Bracket']
  const candidates = [full, tournament.name].flatMap((name) =>
    endings.map((ending) => `${name}: ${ending}`),
  )
  return (
    candidates.find((title) => title.length <= TOURNAMENT_TITLE_LIMIT) ??
    truncate(tournament.name, TOURNAMENT_TITLE_LIMIT)
  )
}

export function tournamentDescription(
  tournament: { name: string; size: number; league: { name: string } | null },
  champion: Pick<TournamentEmcee, 'alias'>[] | null,
): string {
  const league = tournament.league?.name
  const won = champion?.length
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
    ? `Battle Rap Emcees Starting With ${letter === OTHER_LETTER ? 'a Number or Symbol' : letter.toUpperCase()} | FlipTop & More`
    : 'Battle Rap Emcees | FlipTop, Motus & More: Records & Lyrics'

  return {
    title: listPageTitle(title, page),
    description: `${count}${order} on Battle Rap PH, from FlipTop and the rest of Philippine battle rap, with records, battle counts and full battle lyrics.${pagePosition(page, lastPage)}`,
  }
}

export function eventsSnippet(input: {
  page: number
  year: number
  years: Pick<EventYear, 'year'>[]
  lastPage?: number
  totalHits?: number
}): Snippet {
  const { page, year, years, lastPage, totalHits } = input
  const span = yearRange(year ? [year] : years.map((entry) => entry.year))
  const count = totalHits ? plural(totalHits, 'battle rap event') : 'Philippine battle rap events'

  return {
    title: listPageTitle(
      year
        ? `${year} Battle Rap Events | FlipTop & More: Line-ups & Results`
        : 'Battle Rap Events | FlipTop, Motus & More: Line-ups & Results',
      page,
    ),
    description: `${count}${span} on Battle Rap PH, from FlipTop and the rest of Philippine battle rap, with full line-ups, results and battle lyrics.${pagePosition(page, lastPage)}`,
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
    ? `${plural(totalHits, 'Philippine rap battle')} with full transcripts`
    : 'Every Philippine rap battle with a full transcript'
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
