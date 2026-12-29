// Admin Emcees "Most battles" (emcee_battle_count): every battle counts,
// promos included, a battle uploaded in parts counts once, and the list can
// be ordered by it.

export default async ({ db, as, check, equal, one, users: { admin } }) => {
  const ids = {}
  let video = 0
  const save = (battle, emcees, winners) =>
    one(`select * from public.save_battle(null, $1, $2, $3)`, [
      JSON.stringify({
        type: 'ONE_VS_ONE',
        promo: false,
        event_id: ids.event,
        youtube_video_urls: [`https://www.youtube.com/watch?v=bcountvid${String(++video).padStart(2, '0')}`],
        ...battle,
      }),
      emcees,
      winners,
    ])

  await check('emcee battle count: seed battles, a split upload, a promo and an emcee without battles', () =>
    as('authenticated', admin, async () => {
      ids.event = (await one(`insert into public.events (name, date, is_complete) values ('BCount Ahon', '2013-04-10', true) returning id`)).id
      for (const alias of ['BCountOpp', 'BCountMid', 'BCountLow', 'BCountZero']) {
        ids[alias] = (await one(`insert into public.emcees (alias) values ($1) returning id`, [alias])).id
      }
      const mid = [ids.BCountMid, ids.BCountOpp]
      const main = await save({ name: 'BCountMid vs BCountOpp pt. 1' }, mid, [ids.BCountMid])
      await save({ name: 'BCountMid vs BCountOpp pt. 2', part_of: main.id, part_number: 2 }, mid, [])
      await save({ name: 'BCountMid vs BCountOpp pt. 3', part_of: main.id, part_number: 3 }, mid, [])
      await save({ name: 'BCountMid vs BCountOpp promo', promo: true }, mid, [])
      await save({ name: 'BCountLow vs BCountOpp' }, [ids.BCountLow, ids.BCountOpp], [ids.BCountOpp])
    }),
  )

  await check('emcee battle count: parts once, promos counted, ordered most first', () =>
    as('anon', null, async () => {
      const { rows } = await db.query(
        `select e.alias, public.emcee_battle_count(e) as n from public.emcees e
         where e.alias like 'BCount%' order by public.emcee_battle_count(e) desc, e.alias`,
      )
      equal(
        rows.map((row) => [row.alias, row.n]),
        [['BCountOpp', 3], ['BCountMid', 2], ['BCountLow', 1], ['BCountZero', 0]],
        'battle counts',
      )
    }),
  )
}
