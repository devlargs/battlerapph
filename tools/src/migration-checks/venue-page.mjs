// The website's venue page: battles held, who battled there most, and the
// performers of the latest events.

export default async ({ db, as, check, equal, one, users: { admin } }) => {
  const rpc = async (fn, args) =>
    (await db.query(`select public.${fn}(${args.map((_, i) => `$${i + 1}`).join(', ')}) as r`, args)).rows[0].r
  const ids = {}

  await check('venue page: seed a venue with two events and a battle in parts', () =>
    as('authenticated', admin, async () => {
      const add = async (table, values) => {
        const keys = Object.keys(values)
        return (await one(`insert into public.${table} (${keys.join(', ')}) values (${keys.map((_, i) => `$${i + 1}`).join(', ')}) returning id`, Object.values(values))).id
      }
      ids.venue = await add('locations', { name: 'Stats Hall', google_maps_url: 'https://maps.app.goo.gl/stats', is_complete: true })
      ids.empty = await add('locations', { name: 'Stats Empty Room', is_complete: true })
      ids.old = await add('events', { name: 'Stats Old', location_id: ids.venue, date: '2020-01-01', is_complete: true })
      ids.new = await add('events', { name: 'Stats New', location_id: ids.venue, date: '2021-01-01', is_complete: true })
      ids.undated = await add('events', { name: 'Stats Undated', location_id: ids.venue, is_complete: true })
      for (const alias of ['StatsA', 'StatsB', 'StatsC', 'StatsD']) ids[alias] = await add('emcees', { alias })
      const battle = async (name, event, aliases, partOf) => {
        const id = await add('battles', { name, type: 'ONE_VS_ONE', promo: false, event_id: event, ...(partOf && { part_of: partOf, part_number: 2 }) })
        for (const [position, alias] of aliases.entries()) {
          await db.query(`insert into public.battle_emcees (battle_id, emcee_id, position) values ($1, $2, $3)`, [id, ids[alias], position])
        }
        return id
      }
      const main = await battle('Stats 1', ids.old, ['StatsB', 'StatsA'])
      await battle('Stats 1 part 2', ids.old, ['StatsB', 'StatsA'], main)
      await battle('Stats 2', ids.new, ['StatsC', 'StatsB'])
      await battle('Stats 3', ids.new, ['StatsD', 'StatsB'])
    }),
  )

  await check('venue page: battles and top emcees count a battle in parts once', () =>
    as('anon', null, async () => {
      const stats = await rpc('web_location_stats', [ids.venue])
      equal(stats.battleCount, 3, 'battles')
      equal(stats.topEmcees.map((e) => [e.alias, e.battleCount]), [['StatsB', 3], ['StatsA', 1], ['StatsC', 1]], 'most battles, then name, three at most')
      equal(await rpc('web_location_stats', [ids.empty]), { battleCount: 0, topEmcees: [] }, 'no events')
    }),
  )

  await check('venue page: lineups name each performer once for the latest events', () =>
    as('anon', null, async () => {
      const lineups = await rpc('web_location_lineups', [ids.venue, 20])
      equal(lineups[ids.new].map((e) => e.alias), ['StatsB', 'StatsC', 'StatsD'], 'newest event')
      equal(lineups[ids.old].map((e) => e.alias), ['StatsA', 'StatsB'], 'parts add nobody twice')
      equal(Object.keys(await rpc('web_location_lineups', [ids.venue, 1])), [ids.new], 'latest only')
      equal(await rpc('web_location_lineups', [ids.empty, 20]), {}, 'no events')
    }),
  )

  await check('venue page: the venue carries its Google Maps link', () =>
    as('anon', null, async () => {
      equal((await rpc('web_location_detail', [ids.venue])).googleMapsUrl, 'https://maps.app.goo.gl/stats', 'link')
    }),
  )
}
