// An event whose Complete switch is off is left out of every public read of
// events; its battles stay, showing no event but keeping their league. Events
// also take an optional YouTube playlist link.

export default async ({ db, as, check, equal, one, rejects, users: { admin } }) => {
  const call = async (sql, args = []) => (await db.query(`select ${sql} as r`, args)).rows[0].r
  const ids = {}

  await check('hidden events: new events start incomplete', () =>
    as('authenticated', admin, async () => {
      const event = await one(`insert into public.events (name) values ('Hev Default Night') returning is_complete`)
      equal(event.is_complete, false, 'default')
    }),
  )

  await check('hidden events: seed a complete and an incomplete event', () =>
    as('authenticated', admin, async () => {
      ids.league = (await one(`insert into public.leagues (name) values ('Hev League') returning id, slug`))
      ids.venue = (await one(`insert into public.locations (name, is_complete) values ('Hev Hall', true) returning id, slug`))
      ids.emcee = (await one(`insert into public.emcees (alias) values ('HevEmcee') returning id`)).id
      for (const [key, name, date, complete] of [
        ['shown', 'Hev Shown Night', '2023-03-01T00:00:00Z', true],
        ['hidden', 'Hev Hidden Night', '2023-04-01T00:00:00Z', false],
      ]) {
        const event = await one(
          `insert into public.events (name, league_id, location_id, date, is_complete) values ($1, $2, $3, $4, $5) returning id, slug`,
          [name, ids.league.id, ids.venue.id, date, complete],
        )
        const battle = (await one(
          `insert into public.battles (name, type, promo, event_id, youtube_id, youtube_video_urls) values ($1, 'ONE_VS_ONE', false, $2, $3, array['https://www.youtube.com/watch?v=' || $3]) returning id`,
          [`${name} Battle`, event.id, `hev${key}`.padEnd(11, 'x')],
        )).id
        await db.query(`insert into public.battle_emcees (battle_id, emcee_id, position) values ($1, $2, 0)`, [battle, ids.emcee])
        ids[key] = { ...event, battle }
      }
    }),
  )

  await check('hidden events: the incomplete event page and hit are not found', () =>
    as('anon', null, async () => {
      equal((await call(`public.web_event_detail($1)`, [ids.shown.slug])).name, 'Hev Shown Night', 'complete by slug')
      equal(await call(`public.web_event_detail($1)`, [ids.hidden.id]), null, 'incomplete by id')
      equal(await call(`public.web_event_detail($1)`, [ids.hidden.slug]), null, 'incomplete by slug')
      equal(await call(`public.web_event_hit($1)`, [ids.hidden.id]), null, 'hit')
    }),
  )

  await check('hidden events: lists, counts and the sitemap leave out the incomplete event', () =>
    as('anon', null, async () => {
      const both = (names) => [names.includes('Hev Shown Night'), names.includes('Hev Hidden Night')]
      const search = await call(`public.web_search_events('Hev', 'date_desc', null, null, 50, 0, null)`)
      equal(both(search.hits.map((h) => h.name)), [true, false], 'search')
      equal(search.totalHits, 1, 'search total')
      equal(both((await call(`public.web_filter_events($1)`, [ids.league.id])).map((e) => e.name)), [true, false], 'filter')
      const years = await call(`public.web_event_years($1)`, [ids.league.id])
      equal(years.map((y) => [y.year, Number(y.events)]), [[2023, 1]], 'years')
      const neighbours = await call(`public.web_event_neighbours($1)`, [ids.shown.id])
      equal([neighbours.previous, neighbours.next], [null, null], 'neighbours')
      const sitemap = (await db.query(`select id from public.web_sitemap_rows('events')`)).rows.map((r) => r.id)
      equal([sitemap.includes(ids.shown.id), sitemap.includes(ids.hidden.id)], [true, false], 'sitemap')
      const complete = Number((await one(`select count(*) as n from public.events where is_complete`)).n)
      equal(Number((await call(`public.web_site_stats()`)).events), complete, 'site stats')
      equal(both((await call(`public.web_location_events($1)`, [ids.venue.id])).map((e) => e.name)), [true, false], 'venue events')
      equal(Object.keys(await call(`public.web_location_lineups($1, 20)`, [ids.venue.id])), [ids.shown.id], 'venue lineups')
      const venue = (await call(`public.web_locations(1000, 0)`)).locations.find((l) => l.name === 'Hev Hall')
      equal(venue.eventCount, 1, 'venue list count')
      const league = await call(`public.web_league_detail($1)`, [ids.league.slug])
      equal([Number(league.eventCount), league.latestEvents.map((e) => e.name), Number(league.battleCount)], [1, ['Hev Shown Night'], 2], 'league page')
      const listed = (await call(`public.web_leagues()`)).find((l) => l.name === 'Hev League')
      equal([listed.eventCount, listed.battleCount], [1, 2], 'leagues list')
      equal((await call(`public.web_emcee_latest_events($1, 20)`, [ids.emcee])).map((e) => e.name), ['Hev Shown Night'], 'emcee latest events')
    }),
  )

  await check('hidden events: battles of the incomplete event show no event but keep their league', () =>
    as('anon', null, async () => {
      const card = await call(`public.web_battle_card($1)`, [ids.hidden.battle])
      equal([card.event._id, card.event.name, card.event.date, card.event.location, card.event.league?.name], ['', '', null, null, 'Hev League'], 'card')
      equal((await call(`public.web_battle_card($1)`, [ids.shown.battle])).event.name, 'Hev Shown Night', 'shown card')
      const hit = await call(`public.web_battle_hit($1)`, [ids.hidden.battle])
      equal([hit.eventId, hit.eventName, hit.eventSlug, hit.leagueName], [null, null, null, 'Hev League'], 'hit')
      const detail = await call(`public.web_battle_detail($1)`, [ids.hidden.battle])
      equal([detail.event._id, detail.venue], ['', null], 'detail')
      equal((await call(`public.web_battle_detail($1)`, [ids.shown.battle])).venue.name, 'Hev Hall', 'shown detail venue')
      const year = (await call(`public.web_year_battles(2023)`)).map((b) => b.name)
      equal([year.includes('Hev Shown Night Battle'), year.includes('Hev Hidden Night Battle')], [true, false], 'year battles')
      const others = await call(`public.web_battle_emcee_battles($1, 12)`, [ids.shown.battle])
      equal(others[0].battles.map((b) => [b.name, b.eventName ?? null]), [['Hev Hidden Night Battle', null]], 'other battles')
      const rows = (await db.query(`select id from public.web_sitemap_rows('battles')`)).rows.map((r) => r.id)
      equal(rows.includes(ids.hidden.battle), rows.includes(ids.shown.battle), 'battles stay in the sitemap alike')
    }),
  )

  await check('hidden events: switching Complete on shows the event again', () =>
    as('authenticated', admin, async () => {
      await db.query(`update public.events set is_complete = true where id = $1`, [ids.hidden.id])
      equal((await call(`public.web_event_detail($1)`, [ids.hidden.id])).name, 'Hev Hidden Night', 'page back')
      equal((await call(`public.web_battle_card($1)`, [ids.hidden.battle])).event.name, 'Hev Hidden Night', 'card back')
    }),
  )

  await check('event playlist: only a YouTube playlist link is stored', () =>
    as('authenticated', admin, async () => {
      const url = 'https://www.youtube.com/playlist?list=PLhev_123-abc'
      await db.query(`update public.events set youtube_playlist_url = $1 where id = $2`, [url, ids.shown.id])
      equal((await one(`select youtube_playlist_url from public.events where id = $1`, [ids.shown.id])).youtube_playlist_url, url, 'stored')
      for (const bad of ['https://www.youtube.com/watch?v=abc', 'https://example.com/playlist?list=PL1', '']) {
        await rejects(db.query(`update public.events set youtube_playlist_url = $1 where id = $2`, [bad, ids.shown.id]), 'events_youtube_playlist_url_check')
      }
    }),
  )
}
