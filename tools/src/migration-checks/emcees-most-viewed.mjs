// Emcee directory "Most viewed" (web_search_emcees with 'views_desc'): emcees
// ordered by the total views of their battles, a battle uploaded in parts
// counted once with every part's views, emcees without battles last by alias.

const search = async (db, query, sort) =>
  (await db.query(`select public.web_search_emcees($1, $2, 24, 0) as r`, [query, sort])).rows[0].r

export default async ({ db, as, check, equal, one, users: { admin } }) => {
  const ids = {}
  let video = 0
  const save = (battle, emcees, winners) =>
    one(`select * from public.save_battle(null, $1, $2, $3)`, [
      JSON.stringify({
        type: 'ONE_VS_ONE',
        promo: false,
        event_id: ids.event,
        youtube_video_urls: [`https://www.youtube.com/watch?v=mvsortvid${String(++video).padStart(2, '0')}`],
        ...battle,
      }),
      emcees,
      winners,
    ])

  await check('emcees most viewed: seed battles, a split upload and emcees without battles', () =>
    as('authenticated', admin, async () => {
      ids.event = (await one(`insert into public.events (name, date) values ('MvSort Ahon', '2012-03-10') returning id`)).id
      for (const alias of ['MvSortOpp', 'MvSortHigh', 'MvSortLow', 'MvSortZero', 'MvSortAlpha']) {
        ids[alias] = (await one(`insert into public.emcees (alias) values ($1) returning id`, [alias])).id
      }
      const high = [ids.MvSortHigh, ids.MvSortOpp]
      const main = await save({ name: 'MvSortHigh vs MvSortOpp pt. 1' }, high, [ids.MvSortHigh])
      const part = await save({ name: 'MvSortHigh vs MvSortOpp pt. 2', part_of: main.id, part_number: 2 }, high, [])
      const low = await save({ name: 'MvSortLow vs MvSortOpp' }, [ids.MvSortLow, ids.MvSortOpp], [ids.MvSortOpp])
      await db.query(`update public.battles set youtube_views = 100 where id = $1`, [main.id])
      await db.query(`update public.battles set youtube_views = 40 where id = $1`, [part.id])
      await db.query(`update public.battles set youtube_views = 50 where id = $1`, [low.id])
    }),
  )

  await check('emcees most viewed: ranks by total views, parts counted once, no battles last by alias', () =>
    as('anon', null, async () => {
      const aliases = (await search(db, 'MvSort', 'views_desc')).hits.map((hit) => hit.alias)
      equal(aliases, ['MvSortOpp', 'MvSortHigh', 'MvSortLow', 'MvSortAlpha', 'MvSortZero'], 'most viewed order')
    }),
  )

  await check('emcees most viewed: the alphabetical sorts are unchanged', () =>
    as('anon', null, async () => {
      const asc = (await search(db, 'MvSort', 'alias_asc')).hits.map((hit) => hit.alias)
      equal(asc, ['MvSortAlpha', 'MvSortHigh', 'MvSortLow', 'MvSortOpp', 'MvSortZero'], 'A → Z')
      const desc = (await search(db, 'MvSort', 'alias_desc')).hits.map((hit) => hit.alias)
      equal(desc, ['MvSortZero', 'MvSortOpp', 'MvSortLow', 'MvSortHigh', 'MvSortAlpha'], 'Z → A')
    }),
  )

  await check('emcees most viewed: match rank still comes first with a query', () =>
    as('anon', null, async () => {
      // "MvSortZ" starts MvSortZero's alias (rank 4); nothing else matches it.
      const aliases = (await search(db, 'MvSortZ', 'views_desc')).hits.map((hit) => hit.alias)
      equal(aliases[0], 'MvSortZero', 'prefix match first')
    }),
  )

  await check('emcee card views: every hit carries totalViews under every sort', () =>
    as('anon', null, async () => {
      const expected = { MvSortOpp: 190, MvSortHigh: 140, MvSortLow: 50, MvSortAlpha: 0, MvSortZero: 0 }
      for (const sort of ['alias_asc', 'alias_desc', 'views_desc']) {
        const views = Object.fromEntries(
          (await search(db, 'MvSort', sort)).hits.map((hit) => [hit.alias, hit.totalViews]),
        )
        equal(views, expected, `totalViews (${sort})`)
      }
    }),
  )
}
