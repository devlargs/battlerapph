// A battle's format can change after creation: the counts are checked against
// the new format, the judging is dropped, and a battle in a bracket keeps its
// format.

export default async ({ db, as, check, rejects, equal, one, users: { admin } }) => {
  const ids = {}
  const url = (n) => `https://www.youtube.com/watch?v=edittype${String(n).padStart(3, '0')}`
  const update = (id, battle, emcees, winners) =>
    one(`select * from public.save_battle($1, $2, $3, $4)`, [
      id,
      JSON.stringify(battle),
      emcees.map((key) => ids[key]),
      winners.map((key) => ids[key]),
    ])
  const judge = (battleId, votedFor) =>
    one(`select public.save_battle_judging($1, $2) as j`, [
      battleId,
      JSON.stringify([{ judgeId: null, name: 'Edit Type Judge', content: 'Close one', votedFor: votedFor.map((key) => ids[key]) }]),
    ])
  const judging = async (id) => (await one(`select judging from public.battles where id = $1`, [id])).judging

  await check('edit battle type: seed emcees, a judged 2v2 and a 1v1', () =>
    as('authenticated', admin, async () => {
      const league = (await one(`insert into public.leagues (name) values ('Edit Type League') returning id`)).id
      ids.event = (await one(`insert into public.events (name, league_id, date, is_complete) values ('Edit Type Event', $1, now(), true) returning id`, [league])).id
      for (const key of ['a', 'b', 'c', 'd']) {
        ids[key] = (await one(`insert into public.emcees (alias) values ($1) returning id`, [`EditType${key.toUpperCase()}`])).id
      }
      ids.team = (await update(null, { name: 'Edit Type Team', type: 'TWO_VS_TWO', event_id: ids.event, youtube_video_urls: [url(1)] }, ['a', 'b', 'c', 'd'], ['a', 'b'])).id
      ids.solo = (await update(null, { name: 'Edit Type Solo', type: 'ONE_VS_ONE', event_id: ids.event, youtube_video_urls: [url(2)] }, ['a', 'b'], ['a'])).id
      await judge(ids.team, ['a', 'b'])
      await judge(ids.solo, ['a'])
    }),
  )

  await check('edit battle type: same format keeps judging', () =>
    as('authenticated', admin, async () => {
      await update(ids.solo, { name: 'Edit Type Solo Renamed' }, ['a', 'b'], ['a'])
      equal((await judging(ids.solo)).length, 1, 'judging kept')
    }),
  )

  await check('edit battle type: counts follow the new format', () =>
    as('authenticated', admin, async () => {
      await rejects(update(ids.solo, { type: 'ONE_VS_ONE_VS_ONE' }, ['a', 'b'], ['a']), 'battle_emcee_count')
      equal((await one(`select type from public.battles where id = $1`, [ids.solo])).type, 'ONE_VS_ONE', 'still 1v1')
      const saved = await update(ids.solo, { type: 'ONE_VS_ONE_VS_ONE' }, ['a', 'b', 'c'], ['a'])
      equal([saved.type, saved.name], ['ONE_VS_ONE_VS_ONE', 'Edit Type Solo Renamed'], 'now 1v1v1, name kept')
      equal(await judging(ids.solo), [], 'judging dropped')
    }),
  )

  await check('edit battle type: 2v2 to 1v1 drops judging', () =>
    as('authenticated', admin, async () => {
      const saved = await update(ids.team, { type: 'ONE_VS_ONE' }, ['a', 'b'], ['a'])
      equal(saved.type, 'ONE_VS_ONE', 'now 1v1')
      equal(await judging(ids.team), [], 'judging dropped')
    }),
  )

  await check('edit battle type: a battle in a bracket keeps its format', async () => {
    const league = (await one(`select id from public.leagues where name = 'Edit Type League'`)).id
    const t = (await one(`insert into public.tournaments (name, league_id, type, size) values ('Edit Type Cup', $1, 'ONE_VS_ONE', 4) returning id`, [league])).id
    await as('authenticated', admin, async () => {
      await db.query(`select public.set_tournament_match($1, 1, 1, $2, $3, $4, null)`, [t, [ids.a], [ids.b], ids.team])
      await rejects(update(ids.team, { type: 'TWO_VS_TWO' }, ['a', 'b', 'c', 'd'], ['a', 'b']), 'tournament_battle_type')
      equal((await one(`select type from public.battles where id = $1`, [ids.team])).type, 'ONE_VS_ONE', 'format kept')
      await update(ids.team, { name: 'Edit Type Team Renamed' }, ['a', 'b'], ['a'])
    })
  })
}
