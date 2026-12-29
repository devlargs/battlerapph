// 1v1v1 (three-way) battles: three emcees and one winner, one judging vote
// each, no team sides, and they leave the FlipTop one-on-one record alone.

export default async ({ db, as, check, rejects, equal, one, users: { admin } }) => {
  const ids = {}
  let n = 0
  const save = (emcees, winners) =>
    one(`select * from public.save_battle(null, $1, $2, $3)`, [
      JSON.stringify({ name: `Three Way Battle ${++n}`, type: 'ONE_VS_ONE_VS_ONE', promo: false, event_id: ids.event, youtube_video_urls: [`https://www.youtube.com/watch?v=threeway${String(n).padStart(3, '0')}`] }),
      emcees.map((key) => ids[key]),
      winners.map((key) => ids[key]),
    ])

  await check('three-way battles: saved with three emcees and one winner', () =>
    as('authenticated', admin, async () => {
      const fliptop = (await one(`select id from public.leagues where slug = 'fliptop'`)).id
      ids.event = (await one(`insert into public.events (name, league_id, date, is_complete) values ('Three Way Event', $1, now(), true) returning id`, [fliptop])).id
      for (const key of ['a', 'b', 'c']) {
        ids[key] = (await one(`insert into public.emcees (alias) values ($1) returning id`, [`ThreeWay${key.toUpperCase()}`])).id
      }
      equal((await one(`select participants, winners from public.battle_type_shape('ONE_VS_ONE_VS_ONE')`)), { participants: 3, winners: 1 }, 'shape')
      ids.battle = (await save(['a', 'b', 'c'], ['a'])).id
      const rows = (await db.query(`select emcee_id, is_winner from public.battle_emcees where battle_id = $1 order by position`, [ids.battle])).rows
      equal(rows.map((row) => [row.emcee_id, row.is_winner]), [[ids.a, true], [ids.b, false], [ids.c, false]], 'participants')
    }),
  )

  await check('three-way battles: wrong emcee or winner counts fail', () =>
    as('authenticated', admin, async () => {
      await rejects(save(['a', 'b'], ['a']), 'battle_emcee_count')
      await rejects(save(['a', 'b', 'c'], ['a', 'b']), 'battle_winner_count')
    }),
  )

  await check('three-way battles: judges vote for one emcee', () =>
    as('authenticated', admin, async () => {
      await rejects(
        one(`select public.save_battle_judging($1, $2) as j`, [ids.battle, JSON.stringify([{ judgeId: null, name: 'Three Way Judge', content: 'Close', votedFor: [ids.a, ids.b] }])]),
        'battle_judging_vote_count',
      )
      const stored = (await one(`select public.save_battle_judging($1, $2) as j`, [ids.battle, JSON.stringify([{ judgeId: null, name: 'Three Way Judge', content: 'Close', votedFor: [ids.a] }])])).j
      equal(stored.length, 1, 'one judge stored')
    }),
  )

  await check('three-way battles: no team sides and no one-on-one record', () =>
    as('anon', null, async () => {
      const battle = (await db.query(`select public.web_battle_detail($1) as r`, [ids.battle])).rows[0].r
      equal(battle.teams ?? null, null, 'teams')
      equal(battle.emcees.length, 3, 'emcees on the page')
      const rec = await one(`select wins, losses from public.emcee_records($1)`, [[ids.a]])
      equal([Number(rec.wins), Number(rec.losses)], [0, 0], 'winner keeps a 0-0 one-on-one record')
    }),
  )
}
