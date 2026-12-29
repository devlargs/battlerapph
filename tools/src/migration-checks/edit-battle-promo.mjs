// Editing promo: a battle can be switched to or from promo after it is
// created. Becoming promo drops its winners and judging, so it leaves the
// records; switching back needs winners again. A main battle and its parts
// share one promo setting.

export default async ({ db, as, check, rejects, equal, one, users: { admin } }) => {
  const ids = {}
  let video = 0
  const save = (id, battle, emcees, winners) =>
    one(`select * from public.save_battle($1, $2, $3, $4)`, [
      id,
      JSON.stringify({
        type: 'ONE_VS_ONE',
        youtube_video_urls: [`https://www.youtube.com/watch?v=promoedit${String(++video).padStart(2, '0')}`],
        ...battle,
      }),
      emcees,
      winners,
    ])
  const judging = (judgeId, votedFor) => JSON.stringify([{ judgeId, votedFor: [votedFor], content: 'Clean win' }])
  const recordCount = async (battleId) =>
    (await one(`select count(*)::int as n from public.battle_records where battle_id = $1`, [battleId])).n

  await check('edit promo: seed a judged battle and a split battle', () =>
    as('authenticated', admin, async () => {
      ids.event = (await one(`insert into public.events (name, date, is_complete) values ('Promo Edit Night', '2010-06-01', true) returning id`)).id
      ids.a = (await one(`insert into public.emcees (alias) values ('PromoEditA') returning id`)).id
      ids.b = (await one(`insert into public.emcees (alias) values ('PromoEditB') returning id`)).id
      ids.judge = (await one(`insert into public.emcees (alias) values ('PromoEditJudge') returning id`)).id
      const pair = [ids.a, ids.b]
      ids.battle = (await save(null, { name: 'PromoEdit A vs B', promo: false, event_id: ids.event }, pair, [ids.a])).id
      await db.query(`update public.battles set judging = $1::jsonb where id = $2`, [judging(ids.judge, ids.a), ids.battle])
      ids.main = (await save(null, { name: 'PromoEdit pt. 1', promo: false, event_id: ids.event }, pair, [ids.b])).id
      ids.part = (
        await save(null, { name: 'PromoEdit pt. 2', promo: false, event_id: ids.event, part_of: ids.main, part_number: 2 }, pair, [])
      ).id
      await db.query(`update public.battles set judging = $1::jsonb where id = $2`, [judging(ids.judge, ids.b), ids.part])
      equal(await recordCount(ids.battle), 2, 'counted before')
    }),
  )

  await check('edit promo: turning promo on clears winners and judging and leaves the records', () =>
    as('authenticated', admin, async () => {
      await rejects(save(ids.battle, { promo: true }, [ids.a, ids.b], [ids.a]), 'battle_promo_winners')
      const saved = await save(ids.battle, { promo: true }, [ids.a, ids.b], [])
      equal(saved.promo, true, 'promo saved')
      equal(saved.judging, [], 'judging cleared')
      equal((await one(`select count(*)::int as n from public.battle_emcees where battle_id = $1 and is_winner`, [ids.battle])).n, 0, 'no winners')
      equal(await recordCount(ids.battle), 0, 'not counted')
    }),
  )

  await check('edit promo: turning promo off needs winners and does not bring judging back', () =>
    as('authenticated', admin, async () => {
      await rejects(save(ids.battle, { promo: false }, [ids.a, ids.b], []), 'battle_winner_count')
      const saved = await save(ids.battle, { promo: false }, [ids.a, ids.b], [ids.b])
      equal(saved.promo, false, 'promo off')
      equal(saved.judging, [], 'judging stays empty')
      equal(await recordCount(ids.battle), 2, 'counted again')
    }),
  )

  await check('edit promo: saving an unchanged non-promo battle keeps its judging', () =>
    as('authenticated', admin, async () => {
      await db.query(`update public.battles set judging = $1::jsonb where id = $2`, [judging(ids.judge, ids.b), ids.battle])
      const saved = await save(ids.battle, { name: 'PromoEdit A vs B' }, [ids.a, ids.b], [ids.b])
      equal(saved.judging.length, 1, 'judging kept')
    }),
  )

  await check('edit promo: parts follow their main battle', () =>
    as('authenticated', admin, async () => {
      await save(ids.main, { promo: true }, [ids.a, ids.b], [])
      const part = await one(`select promo, judging from public.battles where id = $1`, [ids.part])
      equal(part.promo, true, 'part became promo')
      equal(part.judging, [], 'part judging cleared')
      const resaved = await save(ids.part, { promo: false }, [ids.a, ids.b], [])
      equal(resaved.promo, true, 'a part keeps its main battle promo setting')
      await save(ids.main, { promo: false }, [ids.a, ids.b], [ids.b])
      equal((await one(`select promo from public.battles where id = $1`, [ids.part])).promo, false, 'part back to non-promo')
    }),
  )

  await check('edit promo: a battle linked as a part takes the main battle promo setting', () =>
    as('authenticated', admin, async () => {
      await save(ids.main, { promo: true }, [ids.a, ids.b], [])
      ids.part3 = (await save(null, { name: 'PromoEdit pt. 3', promo: false, event_id: ids.event }, [ids.a, ids.b], [ids.a])).id
      const linked = await save(ids.part3, { part_of: ids.main, part_number: 3 }, [ids.a, ids.b], [])
      equal(linked.promo, true, 'linked part is promo')
    }),
  )
}
