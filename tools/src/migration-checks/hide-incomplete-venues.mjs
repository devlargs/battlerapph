// A venue whose Complete switch is off is left out of every public read: the
// venue list, top venues, its page, the sitemap, the site count, and the venue
// shown on events, battles, emcee pages and tournaments.

export default async ({ db, as, check, equal, one, users: { admin } }) => {
  const call = async (sql, args = []) => (await db.query(`select ${sql} as r`, args)).rows[0].r
  const ids = {}

  await check('hidden venues: seed a complete and an incomplete venue', () =>
    as('authenticated', admin, async () => {
      ids.emcee = (await one(`insert into public.emcees (alias) values ('HiddenVenueEmcee') returning id`)).id
      for (const [key, name, complete] of [['shown', 'Hiv Shown Hall', true], ['hidden', 'Hiv Hidden Hall', false]]) {
        const venue = (await one(
          `insert into public.locations (name, address, province, is_complete) values ($1, '1 Rizal St', 'Cebu', $2) returning id, slug`,
          [name, complete],
        ))
        ids[key] = venue
        const events = []
        for (let n = 1; n <= 2; n += 1) {
          const event = (await one(
            `insert into public.events (name, location_id, date, is_complete) values ($1, $2, $3, true) returning id, slug`,
            [`${name} Night ${n}`, venue.id, `202${n}-01-01T00:00:00Z`],
          ))
          const battle = (await one(
            `insert into public.battles (name, type, promo, event_id) values ($1, 'ONE_VS_ONE', false, $2) returning id`,
            [`${name} Battle ${n}`, event.id],
          )).id
          await db.query(`insert into public.battle_emcees (battle_id, emcee_id, position) values ($1, $2, 0)`, [battle, ids.emcee])
          events.push({ ...event, battle })
        }
        ids[`${key}Events`] = events
      }
    }),
  )

  await check('hidden venues: lists, counts and the sitemap leave out the incomplete venue', () =>
    as('anon', null, async () => {
      const complete = Number((await one(`select count(*) as n from public.locations where is_complete`)).n)
      const list = await call(`public.web_locations(1000, 0)`)
      const names = list.locations.map((l) => l.name)
      equal([names.includes('Hiv Shown Hall'), names.includes('Hiv Hidden Hall')], [true, false], 'venue list')
      equal(list.totalCount, complete, 'list total')
      const top = await call(`public.web_top_locations(100, 2)`)
      const topNames = top.locations.map((l) => l.name)
      equal([topNames.includes('Hiv Shown Hall'), topNames.includes('Hiv Hidden Hall')], [true, false], 'top venues')
      equal(top.totalCount, complete, 'top total')
      equal(Number((await call(`public.web_site_stats()`)).locations), complete, 'site stats')
      const sitemap = (await db.query(`select id from public.web_sitemap_rows('locations')`)).rows.map((r) => r.id)
      equal([sitemap.includes(ids.shown.id), sitemap.includes(ids.hidden.id)], [true, false], 'sitemap')
    }),
  )

  await check('hidden venues: the incomplete venue page is not found', () =>
    as('anon', null, async () => {
      equal((await call(`public.web_location_detail($1)`, [ids.shown.slug])).name, 'Hiv Shown Hall', 'complete by slug')
      equal(await call(`public.web_location_detail($1)`, [ids.hidden.id]), null, 'incomplete by id')
      equal(await call(`public.web_location_detail($1)`, [ids.hidden.slug]), null, 'incomplete by slug')
    }),
  )

  await check('hidden venues: events and battles held there show no venue', () =>
    as('anon', null, async () => {
      const [shown] = ids.shownEvents
      const [hidden] = ids.hiddenEvents
      equal((await call(`public.web_event_detail($1)`, [shown.id])).location.name, 'Hiv Shown Hall', 'event detail shown')
      equal((await call(`public.web_event_detail($1)`, [hidden.id])).location, null, 'event detail hidden')
      const hit = await call(`public.web_event_hit($1)`, [hidden.id])
      equal([hit.locationId, hit.locationSlug, hit.locationName], [null, null, null], 'event hit hidden')
      equal((await call(`public.web_event_hit($1)`, [shown.id])).locationName, 'Hiv Shown Hall', 'event hit shown')
      equal((await call(`public.web_battle_card($1)`, [hidden.battle])).event.location, null, 'battle card hidden')
      equal((await call(`public.web_battle_card($1)`, [shown.battle])).event.location.name, 'Hiv Shown Hall', 'battle card shown')
      equal((await call(`public.web_battle_detail($1)`, [hidden.battle])).venue, null, 'battle detail hidden')
      equal((await call(`public.web_battle_detail($1)`, [shown.battle])).venue.name, 'Hiv Shown Hall', 'battle detail shown')
      const latest = await call(`public.web_emcee_latest_events($1, 20)`, [ids.emcee])
      equal(latest.map((e) => e.venue.name), ['Hiv Shown Hall', 'Hiv Shown Hall'], 'emcee latest events')
    }),
  )

  await check('hidden venues: switching Complete on shows the venue again', () =>
    as('authenticated', admin, async () => {
      await db.query(`update public.locations set is_complete = true where id = $1`, [ids.hidden.id])
      equal((await call(`public.web_location_detail($1)`, [ids.hidden.id])).name, 'Hiv Hidden Hall', 'page back')
      equal((await call(`public.web_event_detail($1)`, [ids.hiddenEvents[0].id])).location.name, 'Hiv Hidden Hall', 'event venue back')
    }),
  )
}
