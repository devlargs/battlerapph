// An emcee's record counts only one-on-one battles in the FlipTop league:
// team battles, royal rumbles and other leagues do not change it.

export default async ({ db, as, check, equal, one, users: { admin } }) => {
  const ids = {}
  const record = async (id) => {
    const row = await one(`select wins, losses, win_rate from public.emcee_records($1)`, [[id]])
    return [Number(row.wins), Number(row.losses), row.win_rate]
  }

  await check('fliptop record: seed battles across formats and leagues', () =>
    as('authenticated', admin, async () => {
      const fliptop = (await one(`select id from public.leagues where slug = 'fliptop'`)).id
      const other = (await one(`insert into public.leagues (name) values ('Other Record League') returning id`)).id
      ids.ft = (await one(`insert into public.events (name, league_id, date, is_complete) values ('FT Record Event', $1, now(), true) returning id`, [fliptop])).id
      ids.other = (await one(`insert into public.events (name, league_id, date, is_complete) values ('Other Record Event', $1, now(), true) returning id`, [other])).id
      for (const key of ['a', 'b', 'c', 'd', 'e', 't']) {
        ids[key] = (await one(`insert into public.emcees (alias) values ($1) returning id`, [`FtRecord${key.toUpperCase()}`])).id
      }
      let n = 0
      const save = async (type, event, emcees, winners) =>
        (await one(`select * from public.save_battle(null, $1, $2, $3)`, [
          JSON.stringify({ name: `FT Record Battle ${++n}`, type, promo: false, event_id: ids[event], youtube_video_urls: [`https://www.youtube.com/watch?v=ftrecord${String(n).padStart(3, '0')}`] }),
          emcees.map((key) => ids[key]),
          winners.map((key) => ids[key]),
        ])).id
      ids.solo = await save('ONE_VS_ONE', 'ft', ['a', 'b'], ['a'])
      await save('ONE_VS_ONE', 'ft', ['a', 'c'], ['c'])
      await save('ONE_VS_ONE', 'ft', ['a', 'd'], ['a'])
      await save('ONE_VS_ONE', 'other', ['a', 'b'], ['a'])
      await save('TWO_VS_TWO', 'ft', ['a', 't', 'c', 'd'], ['a', 't'])
      await save('ROYAL_RUMBLE', 'ft', ['a', 'b', 'c', 'd', 'e'], ['a'])
    }),
  )

  await check('fliptop record: only FlipTop one-on-one battles count', () =>
    as('anon', null, async () => {
      equal(await record(ids.a), [2, 1, 67], 'other league, 2v2 and royal rumble left out')
      equal(await record(ids.t), [0, 0, 0], 'emcee with only a team battle')
      equal(await record(ids.e), [0, 0, 0], 'emcee with only a royal rumble')
    }),
  )

  await check('fliptop record: battle page and profile show the same record', () =>
    as('anon', null, async () => {
      const battle = (await db.query(`select public.web_battle_detail($1) as r`, [ids.solo])).rows[0].r
      const a = battle.emcees.find((emcee) => emcee._id === ids.a)
      equal([a.wins, a.losses], [2, 1], 'battle page record')
      const profile = (await db.query(`select public.web_emcee_detail($1) as r`, [ids.a])).rows[0].r
      equal([profile.wins, profile.losses, profile.winRate], [2, 1, 67], 'profile record')
    }),
  )
}
