// The website's league page: one league with its counts, most watched
// battles and latest events, plus league slugs in list rows and the sitemap.

export default async ({ db, as, check, equal, one, rejects, users: { admin } }) => {
  const rpc = async (fn, args) => {
    const placeholders = args.map((_, index) => `$${index + 1}`).join(', ')
    return (await db.query(`select public.${fn}(${placeholders}) as r`, args)).rows[0].r
  }
  const ids = { events: [], battles: [], emcees: [] }

  await check('league page: seed a league with events, battles and a battle in parts', () =>
    as('authenticated', admin, async () => {
      ids.league = (await one(`insert into public.leagues (name, about, website, facebook) values ('Page League', ' The first. ', 'https://league.example.com', '') returning id`)).id
      ids.other = (await one(`insert into public.leagues (name) values ('Page Empty League') returning id`)).id
      ids.founder = (await one(`insert into public.founders (alias) values ('Page Founder') returning id`)).id
      await db.query(`select public.set_league_founders($1, $2)`, [ids.league, [ids.founder]])
      ids.location = (await one(`insert into public.locations (name, is_complete) values ('Page League Hall', true) returning id`)).id
      for (let n = 1; n <= 7; n += 1) {
        ids.events.push((await one(`insert into public.events (name, league_id, location_id, date, is_complete) values ($1, $2, $3, $4, true) returning id`, [`Page Night ${n}`, ids.league, ids.location, `2025-0${n}-01T00:00:00Z`])).id)
      }
      for (let n = 1; n <= 3; n += 1) {
        ids.emcees.push((await one(`insert into public.emcees (alias) values ($1) returning id`, [`PageEmcee${n}`])).id)
      }
      const pair = async (name, eventIndex, corners, views, part) => {
        const battle = (await one(
          `insert into public.battles (name, type, promo, event_id, youtube_views) values ($1, 'ONE_VS_ONE', false, $2, $3) returning id`,
          [name, ids.events[eventIndex], views],
        )).id
        for (const [position, corner] of corners.entries()) {
          await db.query(`insert into public.battle_emcees (battle_id, emcee_id, position) values ($1, $2, $3)`, [battle, ids.emcees[corner], position])
        }
        if (part) await db.query(`update public.battles set part_of = $2, part_number = 2 where id = $1`, [battle, part])
        return battle
      }
      for (let n = 0; n < 7; n += 1) {
        ids.battles.push(await pair(`Page Battle ${n}`, n, n === 0 ? [0, 2] : [0, 1], 100 * (n + 1)))
      }
      await pair('Page Battle 0 part 2', 0, [0, 2], 5000, ids.battles[0])
    }),
  )

  await check('league page: details, counts, most watched battles and latest events', () =>
    as('anon', null, async () => {
      const league = await rpc('web_league_detail', ['page-league'])
      equal([league._id, league.name, league.slug, league.about, league.website, league.facebook], [ids.league, 'Page League', 'page-league', 'The first.', 'https://league.example.com', null], 'fields')
      equal(league.founders, ['Page Founder'], 'founders')
      equal([league.eventCount, league.battleCount, league.emceeCount], [7, 7, 3], 'a part is not another battle, an emcee counts once')
      equal(league.topBattles.map((b) => b.youtubeViews), [5100, 700, 600, 500, 400, 300], 'six most watched, parts summed')
      equal(league.latestEvents.map((e) => e.name), [7, 6, 5, 4, 3, 2].map((n) => `Page Night ${n}`), 'six latest events')
      equal((await rpc('web_league_detail', [ids.league]))._id, ids.league, 'by id')
      equal(await rpc('web_league_detail', ['no-such-league']), null, 'unknown league')
      const empty = await rpc('web_league_detail', [ids.other])
      equal([empty.eventCount, empty.battleCount, empty.emceeCount, empty.topBattles, empty.latestEvents, empty.founders], [0, 0, 0, [], [], []], 'empty league')
    }),
  )

  await check('league page: the battle and emcee lists filtered by the league hold as many as it counts', () =>
    as('anon', null, async () => {
      const league = await rpc('web_league_detail', [ids.league])
      const emcees = async (query, limit, leagueId) =>
        (await db.query(
          `select public.web_search_emcees(p_query => $1, p_sort => 'alias_asc', p_limit => $2, p_league_id => $3) as r`,
          [query, limit, leagueId],
        )).rows[0].r
      const all = await emcees('', 24, ids.league)
      equal(all.hits.map((e) => e.alias), ['PageEmcee1', 'PageEmcee2', 'PageEmcee3'], 'only the league emcees')
      equal(all.totalHits, league.emceeCount, 'emcee total is the count')
      const firstPage = await emcees('', 1, ids.league)
      equal([firstPage.hits.length, firstPage.totalHits], [1, league.emceeCount], 'total covers every page')
      equal((await emcees('PageEmcee2', 24, ids.league)).hits[0].alias, 'PageEmcee2', 'query within the league')
      equal((await emcees('', 24, ids.other)).totalHits, 0, 'league without battles')
      equal((await emcees('', 24, '')).totalHits > league.emceeCount, true, 'no league lists everyone')
      equal((await rpc('web_search_battles', ['', 'highest_viewed', ids.league])).totalHits, league.battleCount, 'battle total is the count')
    }),
  )

  await check('leagues list: counts and years match the league page, most events first', () =>
    as('anon', null, async () => {
      const leagues = await rpc('web_leagues', [])
      const league = leagues.find((item) => item._id === ids.league)
      equal(
        [league.name, league.slug, league.about, league.eventCount, league.battleCount, league.emceeCount, league.firstEventYear, league.lastEventYear],
        ['Page League', 'page-league', 'The first.', 7, 7, 3, 2025, 2025],
        'fields',
      )
      const empty = leagues.find((item) => item._id === ids.other)
      equal([empty.about, empty.image, empty.eventCount, empty.battleCount, empty.emceeCount, empty.firstEventYear, empty.lastEventYear], [null, null, 0, 0, 0, null, null], 'empty league')
      const sorted = [...leagues].sort((a, b) => b.eventCount - a.eventCount || a.name.toLowerCase().localeCompare(b.name.toLowerCase()))
      equal(leagues.map((item) => item._id), sorted.map((item) => item._id), 'most events first, then name')
    }),
  )

  await check('league page: list rows carry the league slug', () =>
    as('anon', null, async () => {
      const league = await rpc('web_league_detail', ['page-league'])
      equal([league.topBattles[0].leagueSlug, league.latestEvents[0].leagueSlug], ['page-league', 'page-league'], 'battle and event rows')
      equal((await rpc('web_location_events', [ids.location]))[0].league.slug, 'page-league', 'venue events')
      const tournaments = await rpc('web_tournaments', [])
      for (const hit of tournaments.hits) equal('leagueSlug' in hit, true, 'tournament rows')
    }),
  )

  await check('league page: sitemap lists leagues, dated by their latest event', async () => {
    await db.query(`set session_replication_role = replica`)
    await db.query(`update public.leagues set updated_at = '2026-01-01T00:00:00Z' where id = $1`, [ids.league])
    await db.query(`update public.events set updated_at = '2026-02-03T00:00:00Z' where league_id = $1`, [ids.league])
    await db.query(`set session_replication_role = origin`)
    await as('anon', null, async () => {
      const page = await rpc('web_sitemap_page', ['leagues', 1000, 0])
      const entry = page.items.find((item) => item.handle === 'page-league')
      equal(new Date(entry.updatedAt).toISOString(), '2026-02-03T00:00:00.000Z', 'date is the latest event')
    })
  })

  await check('league page: a founder linked to an emcee carries the emcee page and picture', async () => {
    await as('authenticated', admin, async () => {
      await db.query(`update public.emcees set image = 'https://img.example.com/emcee.webp' where id = $1`, [ids.emcees[0]])
      await db.query(`update public.founders set emcee_id = $2, image = 'https://img.example.com/founder.webp', first_name = 'Juan', last_name = ' ', website = 'https://founder.example.com' where id = $1`, [ids.founder, ids.emcees[0]])
      ids.plainFounder = (await one(`insert into public.founders (alias, image) values ('Plain Founder', 'https://img.example.com/plain.webp') returning id`)).id
      await db.query(`select public.set_league_founders($1, $2)`, [ids.league, [ids.plainFounder, ids.founder]])
    })
    await as('anon', null, async () => {
      const { founders, founderProfiles } = await rpc('web_league_detail', [ids.league])
      equal(founders, ['Plain Founder', 'Page Founder'], 'names stay for older clients')
      const [plain, linked] = founderProfiles
      equal([plain.alias, plain.image, plain.emcee], ['Plain Founder', 'https://img.example.com/plain.webp', null], 'founder without an emcee')
      equal([linked.alias, linked.firstName, linked.lastName, linked.website, linked.facebook], ['Page Founder', 'Juan', null, 'https://founder.example.com', null], 'founder details')
      equal(linked.image, 'https://img.example.com/emcee.webp', "the emcee's picture comes first")
      equal([linked.emcee._id, linked.emcee.slug], [ids.emcees[0], 'pageemcee1'], 'emcee page')
      equal((await rpc('web_league_detail', [ids.other])).founderProfiles, [], 'no founders')
    })
  })

  await check('league page: a linked founder falls back on the emcee for each empty detail', async () => {
    await as('authenticated', admin, async () => {
      await db.query(`update public.emcees set first_name = 'Pedro', last_name = 'Cruz', facebook = 'https://facebook.com/emcee', instagram = 'https://instagram.com/emcee', twitter = ' ', youtube = 'https://youtube.com/@emcee' where id = $1`, [ids.emcees[0]])
      await db.query(`update public.founders set first_name = ' ', last_name = null, facebook = 'https://facebook.com/founder', instagram = '' where id = $1`, [ids.founder])
    })
    await as('anon', null, async () => {
      const [plain, linked] = (await rpc('web_league_detail', [ids.league])).founderProfiles
      equal([linked.firstName, linked.lastName, linked.instagram, linked.youtube], ['Pedro', 'Cruz', 'https://instagram.com/emcee', 'https://youtube.com/@emcee'], "the emcee's details")
      equal([linked.facebook, linked.website], ['https://facebook.com/founder', 'https://founder.example.com'], "the founder's own details win")
      equal([linked.twitter, linked.spotify], [null, null], 'empty on both')
      equal([plain.firstName, plain.facebook, plain.youtube, plain.spotify], [null, null, null, null], 'no emcee to fall back on')
    })
  })

  await check('founders: an emcee is linked once, and deleting the emcee keeps the founder', async () => {
    await as('authenticated', admin, async () => {
      await rejects(db.query(`update public.founders set emcee_id = $2 where id = $1`, [ids.plainFounder, ids.emcees[0]]), 'founders_emcee_id_key')
      const spare = (await one(`insert into public.emcees (alias) values ('Spare Founder Emcee') returning id`)).id
      await db.query(`update public.founders set emcee_id = $2 where id = $1`, [ids.plainFounder, spare])
      ids.spare = spare
    })
    await db.query(`delete from public.emcees where id = $1`, [ids.spare])
    equal((await one(`select emcee_id from public.founders where id = $1`, [ids.plainFounder])).emcee_id, null, 'link cleared')
  })

  await check('league page: a former slug still finds the league', async () => {
    await as('authenticated', admin, () => db.query(`update public.leagues set name = 'Page League Renamed' where id = $1`, [ids.league]))
    await as('anon', null, async () => {
      equal((await rpc('web_league_detail', ['page-league'])).slug, 'page-league-renamed', 'former slug')
    })
  })
}
