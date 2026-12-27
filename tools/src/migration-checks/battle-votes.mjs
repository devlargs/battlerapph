// Community votes on a battle (openspec change battle-community-votes).

export default async ({ db, as, check, rejects, equal, one, users }) => {
  const ids = {}
  const tally = async (battle) => (await one(`select public.web_battle_votes($1) as r`, [battle])).r
  const vote = async (battle, emcee) => (await one(`select public.set_battle_vote($1, $2) as r`, [battle, emcee])).r
  const save = (id, name, type, emcees, winners) =>
    as('authenticated', users.admin, () =>
      one(`select id from public.save_battle($1, $2, $3, $4)`, [
        id,
        { name, type, event_id: ids.event, verse: '', promo: false, youtube_id: '', youtube_video_urls: [], no_video_yet: true },
        emcees,
        winners,
      ]),
    )

  await check('battle votes: seed battles and voters', async () => {
    ids.voter = (await one(`insert into auth.users (email) values ('voter@example.com') returning id`)).id
    ids.other = (await one(`insert into auth.users (email) values ('second-voter@example.com') returning id`)).id
    ids.leaver = (await one(`insert into auth.users (email) values ('leaving-voter@example.com') returning id`)).id
    ids.event = (await one(`select id from public.events limit 1`)).id
    ids.emcees = (
      await db.query(`insert into public.emcees (alias) select 'Vote Emcee ' || chr(64 + n) from generate_series(1, 4) n returning id`)
    ).rows.map((row) => row.id)
    const [a, b] = ids.emcees
    ids.battle = (await save(null, 'Vote Battle', 'ONE_VS_ONE', [a, b], [a])).id
    ids.team = (await save(null, 'Vote Team Battle', 'TWO_VS_TWO', ids.emcees, [a, b])).id
  })

  await check('battle votes: an account counts once, however often it votes, and can move or take back its vote', () =>
    as('authenticated', ids.voter, async () => {
      const [a, b] = ids.emcees
      equal(await tally(ids.battle), { counts: { [a]: 0, [b]: 0 }, total: 0, mine: null }, 'no votes')
      equal(await vote(ids.battle, a), { counts: { [a]: 1, [b]: 0 }, total: 1, mine: a }, 'first vote')
      equal(await vote(ids.battle, a), { counts: { [a]: 1, [b]: 0 }, total: 1, mine: a }, 'same vote again')
      equal(await vote(ids.battle, b), { counts: { [a]: 0, [b]: 1 }, total: 1, mine: b }, 'moved')
      equal(await vote(ids.battle, null), { counts: { [a]: 0, [b]: 0 }, total: 0, mine: null }, 'taken back')
      await vote(ids.battle, a)
    }),
  )

  await check('battle votes: outsiders, team battles and unknown battles are refused', () =>
    as('authenticated', ids.voter, async () => {
      await rejects(vote(ids.battle, ids.emcees[2]), 'battle_vote_not_allowed')
      await rejects(vote(ids.team, ids.emcees[0]), 'battle_vote_not_allowed')
      await rejects(vote('btl_missing', ids.emcees[0]), 'battle_vote_not_allowed')
    }),
  )

  await check('battle votes: a visitor reads the totals only and cannot vote', async () => {
    await as('authenticated', ids.other, () => vote(ids.battle, ids.emcees[0]))
    await as('authenticated', ids.leaver, () => vote(ids.battle, ids.emcees[1]))
    await as('anon', null, async () => {
      const [a, b] = ids.emcees
      equal(await tally(ids.battle), { counts: { [a]: 2, [b]: 1 }, total: 3, mine: null }, 'totals')
      await rejects(vote(ids.battle, a), 'permission denied')
    })
  })

  await check('battle votes: nobody reaches the stored votes directly', async () => {
    for (const [role, user] of [['anon', null], ['authenticated', ids.voter], ['authenticated', users.admin]]) {
      await as(role, user, async () => {
        await rejects(db.query(`select user_id from public.battle_votes`), 'permission denied')
        await rejects(
          db.query(`insert into public.battle_votes (battle_id, user_id, emcee_id) values ($1, $2, $3)`, [ids.battle, ids.other, ids.emcees[0]]),
          'permission denied',
        )
        await rejects(db.query(`delete from public.battle_votes`), 'permission denied')
      })
    }
  })

  await check('battle votes: an admin save keeps the votes, and a replaced emcee stops counting', async () => {
    const [a, b, c] = ids.emcees
    await save(ids.battle, 'Vote Battle Renamed', 'ONE_VS_ONE', [a, b], [a])
    equal(await tally(ids.battle), { counts: { [a]: 2, [b]: 1 }, total: 3, mine: null }, 'after a rename')
    await save(ids.battle, 'Vote Battle Renamed', 'ONE_VS_ONE', [c, b], [b])
    equal(await tally(ids.battle), { counts: { [b]: 1, [c]: 0 }, total: 1, mine: null }, 'after replacing an emcee')
  })

  await check('battle votes: deleting an account or a battle removes the votes', async () => {
    await db.query(`delete from auth.users where id = $1`, [ids.leaver])
    equal((await tally(ids.battle)).total, 0, 'account cascade')
    await db.query(`delete from public.battles where id = $1`, [ids.battle])
    equal((await one(`select count(*)::int as n from public.battle_votes where battle_id = $1`, [ids.battle])).n, 0, 'battle cascade')
  })
}
