// Battle page records: web_battle_detail gives each emcee their one-on-one
// record only, and team battles with a result a record per side, counted from
// battles of the same format where exactly that side's emcees were together.

const detail = async (db, handle) =>
  (await db.query(`select public.web_battle_detail($1) as r`, [handle])).rows[0].r

export default async ({ db, as, check, equal, one, users: { admin } }) => {
  const ids = {}

  await check('battle page records: seed one-on-one and team battles', () =>
    as('authenticated', admin, async () => {
      ids.league = (await one(`select id from public.leagues where slug = 'fliptop'`)).id
      ids.event = (await one(`insert into public.events (name, league_id, date, is_complete) values ('Records Event', $1, now(), true) returning id`, [ids.league])).id
      for (const key of ['a', 'b', 'c', 'd']) {
        ids[key] = (await one(`insert into public.emcees (alias) values ($1) returning id`, [`Records${key.toUpperCase()}`])).id
      }
      let n = 0
      const save = async (type, emcees, winners) =>
        (await one(`select * from public.save_battle(null, $1, $2, $3)`, [
          JSON.stringify({ name: `Records Battle ${++n}`, type, promo: false, event_id: ids.event, youtube_video_urls: [`https://www.youtube.com/watch?v=recordsbtl${n}`] }),
          emcees.map((key) => ids[key]),
          winners.map((key) => ids[key]),
        ])).id
      ids.solo = await save('ONE_VS_ONE', ['a', 'c'], ['a'])
      await save('TWO_VS_TWO', ['a', 'b', 'c', 'd'], ['a', 'b'])
      await save('TWO_VS_TWO', ['a', 'b', 'c', 'd'], ['a', 'c'])
      ids.team = await save('TWO_VS_TWO', ['a', 'b', 'c', 'd'], ['c', 'd'])
      ids.open = (await one(`insert into public.battles (name, type) values ('Records Open Battle', 'TWO_VS_TWO') returning id`)).id
      await db.query(
        `insert into public.battle_emcees (battle_id, emcee_id, position) select $1, e, p::int from unnest($2::text[]) with ordinality as x(e, p)`,
        [ids.open, [ids.a, ids.b, ids.c, ids.d]],
      )
    }),
  )

  await check('battle page records: one-on-one record ignores team battles', () =>
    as('anon', null, async () => {
      const battle = await detail(db, ids.solo)
      const record = (id) => battle.emcees.find((emcee) => emcee._id === id)
      equal([record(ids.a).wins, record(ids.a).losses], [1, 0], 'winner one-on-one only')
      equal([record(ids.c).wins, record(ids.c).losses], [0, 1], 'loser one-on-one only')
      equal(battle.teams, null, 'no sides for one-on-one')
    }),
  )

  await check('battle page records: team record per side', () =>
    as('anon', null, async () => {
      const battle = await detail(db, ids.team)
      equal(
        battle.teams,
        [
          { emceeIds: [ids.a, ids.b], wins: 1, losses: 1 },
          { emceeIds: [ids.c, ids.d], wins: 1, losses: 1 },
        ],
        'sides in emcee order, opposite-side battles not counted',
      )
    }),
  )

  await check('battle page records: no sides without a result', () =>
    as('anon', null, async () => {
      equal((await detail(db, ids.open)).teams, null, 'teams null')
    }),
  )
}
