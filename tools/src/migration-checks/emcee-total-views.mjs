// Admin Emcees "Views" and "Most viewed" (emcee_total_views): the views of
// every battle added up, promos included, each part of a split upload once,
// equal to the website's total, and the list can be ordered by it.

export default async ({ db, as, check, equal, one, users: { admin } }) => {
  const ids = {}
  let video = 0
  const save = async (battle, emcees, views, winners = []) => {
    const { id } = await one(`select * from public.save_battle(null, $1, $2, $3)`, [
      JSON.stringify({
        type: 'ONE_VS_ONE',
        promo: false,
        event_id: ids.event,
        youtube_video_urls: [`https://www.youtube.com/watch?v=tviewsvid${String(++video).padStart(2, '0')}`],
        ...battle,
      }),
      emcees,
      winners,
    ])
    await db.query(`update public.battles set youtube_views = $2 where id = $1`, [id, views])
    return id
  }

  await check('emcee total views: seed battles, a split upload, a promo and an emcee without battles', () =>
    as('authenticated', admin, async () => {
      ids.event = (await one(`insert into public.events (name, date, is_complete) values ('TViews Ahon', '2013-05-10', true) returning id`)).id
      for (const alias of ['TViewsOpp', 'TViewsHigh', 'TViewsLow', 'TViewsZero']) {
        ids[alias] = (await one(`insert into public.emcees (alias) values ($1) returning id`, [alias])).id
      }
      const high = [ids.TViewsHigh, ids.TViewsOpp]
      const main = await save({ name: 'TViewsHigh vs TViewsOpp pt. 1' }, high, 100, [ids.TViewsHigh])
      await save({ name: 'TViewsHigh vs TViewsOpp pt. 2', part_of: main, part_number: 2 }, high, 40)
      await save({ name: 'TViewsHigh vs TViewsOpp promo', promo: true }, high, 7)
      await save({ name: 'TViewsLow vs TViewsOpp' }, [ids.TViewsLow, ids.TViewsOpp], 50, [ids.TViewsOpp])
    }),
  )

  await check('emcee total views: every part once, promos counted, ordered most first, same as the website', () =>
    as('anon', null, async () => {
      const { rows } = await db.query(
        `select e.alias, public.emcee_total_views(e)::int as n from public.emcees e
         where e.alias like 'TViews%' order by public.emcee_total_views(e) desc, e.alias`,
      )
      const totals = rows.map((row) => [row.alias, row.n])
      equal(totals, [['TViewsOpp', 197], ['TViewsHigh', 147], ['TViewsLow', 50], ['TViewsZero', 0]], 'total views')
      const website = await one(`select public.web_search_emcees('TViews', 'views_desc', 24, 0) as r`)
      equal(website.r.hits.map((hit) => [hit.alias, hit.totalViews]), totals, 'website totals')
    }),
  )
}
