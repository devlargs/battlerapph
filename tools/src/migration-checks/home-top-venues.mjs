// The home page's venue band lists venues by events held, most first, and
// leaves out venues with fewer than the minimum.

export default async ({ db, as, check, equal, one, users: { admin } }) => {
  const top = async (...args) => {
    const placeholders = args.map((_, index) => `$${index + 1}`).join(', ')
    return (await db.query(`select public.web_top_locations(${placeholders}) as r`, args)).rows[0].r
  }
  const ids = {}

  await check('home top venues: seed venues with events', () =>
    as('authenticated', admin, async () => {
      const venue = async (name, events) => {
        ids[name] = (await one(`insert into public.locations (name, province, is_complete) values ($1, 'Cebu', true) returning id`, [name])).id
        for (let n = 0; n < events; n += 1) {
          await one(`insert into public.events (name, location_id, date, is_complete) values ($1, $2, now(), true) returning id`, [`${name} Night ${n}`, ids[name]])
        }
      }
      await venue('Top Busy Hall', 30)
      await venue('Top Zeta Bar', 25)
      await venue('Top Alpha Bar', 25)
      await venue('Top Once Club', 1)
      await venue('Top Empty Room', 0)
    }),
  )

  await check('home top venues: ranked by events, ties by name, one-offs left out', () =>
    as('anon', null, async () => {
      const result = await top(100, 2)
      const mine = result.locations.filter((l) => l.name.startsWith('Top '))
      equal(mine.map((l) => [l.name, l.eventCount]), [['Top Busy Hall', 30], ['Top Alpha Bar', 25], ['Top Zeta Bar', 25]], 'order and counts')
      equal(mine[0].province, 'Cebu', 'venue fields kept')
      if (result.locations.some((l) => l.eventCount < 2)) throw new Error('venue under the minimum listed')
      for (let i = 1; i < result.locations.length; i += 1) {
        if (result.locations[i].eventCount > result.locations[i - 1].eventCount) throw new Error('not sorted by events')
      }
      const total = Number((await one(`select count(*) as n from public.locations`)).n)
      equal(result.totalCount, total, 'total counts every venue')
      equal((await top(1, 2)).locations.length, 1, 'limit')
      equal((await top()).locations.length <= 8, true, 'defaults to 8')
    }),
  )
}
