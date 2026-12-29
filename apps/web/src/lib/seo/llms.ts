import type {
  BattleHit,
  BattleYear,
  EmceeHit,
  EmceeLetter,
  EventYear,
  LeagueOption,
  SiteStats,
  TournamentHit,
} from '@battlerapph/data'
import { battleTypeLabel, collapseWhitespace } from '@battlerapph/utils'
import { emceeLetterLabel, emceeRecordText, OTHER_LETTER } from '#/lib/emcee-letters'
import { SITE_NAME } from '#/lib/seo/head-tags'
import { EMCEES_SEARCH_DEFAULTS } from '#/lib/list-search-params'
import { battlesPath, battleYearPath, emceesPath, eventYearPath } from '#/lib/seo/list-search'

export const LLMS_TOP_LIMIT = 25

export type LlmsArchive = {
  stats?: SiteStats
  leagues?: LeagueOption[]
  tournaments?: TournamentHit[]
  battles?: BattleHit[]
  emcees?: EmceeHit[]
  battleYears?: BattleYear[]
  eventYears?: EventYear[]
  letters?: EmceeLetter[]
}

type LlmsLink = { name: string; path: string; note?: string }

type LlmsSection = { heading: string; links: LlmsLink[] }

type Named = { _id: string; slug?: string | null }

const SUMMARY =
  'Independent, non-commercial archive of Philippine battle rap from FlipTop, Motus and other leagues: battle transcripts, emcee records, events, venues and tournaments. Also known as Battle Rap Philippines or BattleRapPH.'

function linkText(value: string): string {
  return collapseWhitespace(value).replace(/[\\[\]]/g, '\\$&')
}

function plural(count: number, noun: string): string {
  return `${count.toLocaleString('en-US')} ${noun}${count === 1 ? '' : 's'}`
}

function handlePath(base: string, item: Named): string {
  return `${base}/${encodeURIComponent(item.slug ?? item._id)}`
}

function present(parts: (string | null | undefined)[]): string {
  return parts.filter(Boolean).join('; ')
}

function holdings(stats: SiteStats | undefined): string {
  if (!stats) return 'The archive holds battles, emcees, events, venues and tournaments.'
  const counts = [
    plural(stats.battles, 'battle'),
    plural(stats.emcees, 'emcee'),
    plural(stats.events, 'event'),
  ].join(', ')
  return `The archive holds ${counts} and ${plural(stats.locations, 'venue')}.`
}

function guidance(stats: SiteStats | undefined, baseUrl: string): string {
  return `${holdings(stats)} Listeners contribute to it and the site's admins maintain it. It does not speak for any league or emcee, and nothing on it is official.

### Page addresses

- Battle: \`${baseUrl}/battles/{slug}\`, for example \`/battles/loonie-vs-tipsy-d\`. Holds the emcees, result, event, date, venue, YouTube video and transcript. This is the page to read and cite for lyrics.
- Emcee: \`${baseUrl}/emcees/{slug}\`. Holds the biography, accolades, wins and losses by format, battle history with every opponent.
- Event: \`${baseUrl}/events/{slug}\`. Holds the date, venue, line-up and results.
- Venue: \`${baseUrl}/locations/{slug}\`. Holds the address and every event held there.
- Tournament: \`${baseUrl}/tournaments/{slug}\`. Holds the bracket, champion and runner-up.
- League: \`${baseUrl}/leagues/{slug}\`. Holds the league's events, tournaments and most viewed battles.

Do not guess a slug: find it in a list page or a sitemap. An address that matches nothing answers 404.

### Reading without a browser

- The pages above, the list pages, the year pages and the letter pages have their content in the server's HTML. No account is needed.
- Text search (\`/battles?q=\`, \`/emcees?q=\`, \`/events?q=\`) loads its results with JavaScript. Without a browser, use the year pages, the letter pages or the sitemaps.
- Watch mode (\`/battles/{slug}/watch\`) also needs JavaScript. The battle page has the same transcript.
- The judges' votes on a battle page open in a tab, so they need JavaScript too. The result does not.
- Lists take \`?page=2\` and up. \`/battles\` and \`/emcees\` show 24 entries per page. A battle year page shows the whole year.

### Accuracy

- Transcripts are written from the battle's video by listeners, and some start as an automatic draft made from the audio. Expect misheard words and lines credited to the wrong emcee.
- Some transcripts name no speakers. In those, the site works out from line counts which emcee is speaking, so treat the attribution as a guess. Lines under "Host / others" are not credited to an emcee.
- Lyrics are mostly in Filipino, often mixed with English. The rest of the site is in English.
- Not every battle has a transcript. Those pages say "No transcript yet"; do not fill in the words.
- The wins and losses in the emcee list and in this file count only FlipTop one-on-one battles that have a recorded winner, without promo battles. An emcee's page also gives a record for each format.
- A battle without a recorded winner is not a loss for anyone: the archive has no result for it. The site shows a promo battle without a winner as a draw.
- Dates are in Philippine time. View counts come from YouTube and are refreshed from time to time.
- Annotations are one listener's reading of a line, not a statement from the emcee.

### Citing and reusing

- Name the battle and its event, credit Battle Rap PH, and link the battle's page.
- To point at a moment, add the time in seconds: \`${baseUrl}/battles/{slug}?t=90\` starts the video at 1:30.
- Raps, lyrics, videos and league trademarks belong to their creators and owners. The archive exists for educational, academic and non-commercial study, so quote short passages and link to the page for the rest.
- Rights holders can ask for a change or removal as the terms page describes.`
}

function mainSections(): LlmsSection[] {
  return [
    {
      heading: 'Main pages',
      links: [
        { name: 'Home', path: '/', note: 'featured battle and search across the archive' },
        { name: 'Battles', path: '/battles', note: 'every battle, most viewed first' },
        {
          name: 'Latest battles',
          path: battlesPath({ sort: 'recent', page: 1 }),
          note: 'every battle, newest event first',
        },
        { name: 'Emcees', path: '/emcees', note: 'every emcee, most viewed first, with FlipTop 1v1 records' },
        { name: 'Events', path: '/events', note: 'every event, newest first' },
        { name: 'Venues', path: '/locations', note: 'every venue, grouped by region' },
        {
          name: 'Tournaments',
          path: '/tournaments',
          note: 'every tournament, with a table of champions and runners-up',
        },
        { name: 'Leagues', path: '/leagues', note: 'every league, with its events, battles and emcees counted' },
      ],
    },
    {
      heading: 'About the archive',
      links: [
        {
          name: 'About',
          path: '/about',
          note: 'what the archive is, how transcripts are made and how mistakes get fixed',
        },
        { name: 'Terms', path: '/terms', note: 'ownership, contributions and takedowns' },
        { name: 'Privacy policy', path: '/privacy', note: 'what the site stores about visitors' },
        { name: 'Contact', path: '/contact', note: 'report a missing battle or ask a question' },
      ],
    },
  ]
}

function names(emcees: { alias: string }[]): string {
  return emcees.map((emcee) => emcee.alias).join(' and ')
}

function tournamentNote(tournament: TournamentHit): string {
  const { champion, runnerUp } = tournament
  const final = champion?.length
    ? `won by ${names(champion)}${runnerUp?.length ? ` over ${names(runnerUp)}` : ''}`
    : 'no champion recorded'
  return present([battleTypeLabel(tournament.type), final])
}

function emceeNote(emcee: EmceeHit): string {
  const record = emceeRecordText(emcee.wins ?? 0, emcee.losses ?? 0)
  return present([
    record && `${record} in FlipTop 1v1s`,
    emcee.battleCount ? `${plural(emcee.battleCount, 'battle')} in the archive` : null,
  ])
}

function archiveSections(archive: LlmsArchive): LlmsSection[] {
  const { leagues, tournaments, battles, emcees, battleYears, eventYears, letters } = archive
  return [
    {
      heading: 'Leagues',
      links: (leagues ?? []).map((league) => ({
        name: league.name,
        path: handlePath('/leagues', league),
      })),
    },
    {
      heading: 'Tournaments',
      links: (tournaments ?? []).map((tournament) => ({
        name: tournament.name,
        path: handlePath('/tournaments', tournament),
        note: tournamentNote(tournament),
      })),
    },
    {
      heading: 'Most viewed battles',
      links: (battles ?? []).map((battle) => ({
        name: battle.name,
        path: handlePath('/battles', battle),
        note: present([battleTypeLabel(battle.type), battle.eventName]),
      })),
    },
    {
      heading: 'Most viewed emcees',
      links: (emcees ?? []).map((emcee) => ({
        name: emcee.alias,
        path: handlePath('/emcees', emcee),
        note: emceeNote(emcee),
      })),
    },
    {
      heading: 'Battles by year',
      links: (battleYears ?? []).map(({ year, battles: count }) => ({
        name: `${year} battles`,
        path: battleYearPath(year),
        note: plural(count, 'battle'),
      })),
    },
    {
      heading: 'Events by year',
      links: (eventYears ?? []).map(({ year, events }) => ({
        name: `${year} events`,
        path: eventYearPath(year),
        note: plural(events, 'event'),
      })),
    },
    {
      heading: 'Emcees by first letter',
      links: (letters ?? []).map(({ letter, emcees: count }) => ({
        name:
          letter === OTHER_LETTER
            ? 'Emcees starting with a number or symbol'
            : `Emcees starting with ${emceeLetterLabel(letter)}`,
        path: emceesPath({ ...EMCEES_SEARCH_DEFAULTS, letter }),
        note: plural(count, 'emcee'),
      })),
    },
  ]
}

function sitemapSection(): LlmsSection {
  return {
    heading: 'Full lists of addresses',
    links: [
      {
        name: 'Sitemap index',
        path: '/sitemap.xml',
        note: 'points to one file per kind of page; together they list every emcee, event, venue, tournament and league, and every battle that has a transcript, with the date each last changed',
      },
    ],
  }
}

function sectionText({ heading, links }: LlmsSection, baseUrl: string): string {
  const items = links.map(({ name, path, note }) => {
    const link = `- [${linkText(name)}](${baseUrl}${path})`
    return note ? `${link}: ${collapseWhitespace(note)}` : link
  })
  return `## ${heading}\n\n${items.join('\n')}`
}

export function buildLlmsTxt(archive: LlmsArchive, baseUrl: string): string {
  const sections = [...mainSections(), ...archiveSections(archive), sitemapSection()]
    .filter(({ links }) => links.length > 0)
    .map((section) => sectionText(section, baseUrl))

  return `${[`# ${SITE_NAME}`, `> ${SUMMARY}`, guidance(archive.stats, baseUrl), ...sections].join('\n\n')}\n`
}
