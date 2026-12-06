export default async ({ db, as, check, rejects, equal, one, users }) => {
  const ids = {}
  const save = (verses, expected) =>
    db.query(`select public.save_battle_verses($1, $2, null, null, null, $3) as r`, [ids.battle, JSON.stringify(verses), expected])
  const lineV1 = [{ id: 1, uid: 'rev_1', timestamp: 1, roundNumber: 1, speaker: 'RevAlpha', text: 'Unang bersyon' }]
  const lineV2 = [{ id: 1, uid: 'rev_1', timestamp: 1, roundNumber: 1, speaker: 'RevAlpha', text: 'Pangalawang bersyon' }]
  // Read as the table owner: admins cannot select the lyric columns directly.
  const stored = async () => (await one(`select verses, verses_revision from public.battles where id = $1`, [ids.battle]))

  await check('verses revision: seed a battle', () =>
    as('authenticated', users.admin, async () => {
      const alpha = (await one(`insert into public.emcees (alias) values ('RevAlpha') returning id`)).id
      const bravo = (await one(`insert into public.emcees (alias) values ('RevBravo') returning id`)).id
      const battle = await one(`select * from public.save_battle(null, $1, $2, $3)`, [
        JSON.stringify({ name: 'RevAlpha vs RevBravo', type: 'ONE_VS_ONE', promo: false, youtube_video_urls: ['https://www.youtube.com/watch?v=revrevrev01'] }),
        [alpha, bravo],
        [alpha],
      ])
      ids.battle = battle.id
      equal((await one(`select verses_revision from public.battles where id = $1`, [ids.battle])).verses_revision, 0, 'new battles start at 0')
    }),
  )

  await check('verses revision: each save bumps it and returns the new value', async () => {
    await as('authenticated', users.admin, async () => {
      equal((await save(lineV1, 0)).rows[0].r, 1, 'first save returns 1')
      equal((await save(lineV1, 1)).rows[0].r, 2, 'a save from the returned revision passes')
    })
    equal((await stored()).verses_revision, 2, 'stored revision')
  })

  await check('verses revision: a save based on an older revision is rejected and changes nothing', async () => {
    await as('authenticated', users.admin, () => rejects(save(lineV2, 1), 'battle_verses_stale'))
    const row = await stored()
    equal(row.verses_revision, 2, 'revision unchanged')
    equal(row.verses[0].text, 'Unang bersyon', 'verses unchanged')
  })

  await check('verses revision: no expected revision skips the check (older admin builds)', async () => {
    await as('authenticated', users.admin, () =>
      db.query(`select public.save_battle_verses($1, $2)`, [ids.battle, JSON.stringify(lineV2)]),
    )
    const row = await stored()
    equal(row.verses_revision, 3, 'still bumped')
    equal(row.verses[0].text, 'Pangalawang bersyon', 'saved')
  })

  await check('verses revision: plain users still get battle_not_found, anon cannot call it', async () => {
    await as('authenticated', users.fan, () => rejects(save(lineV1, 3), 'battle_not_found'))
    await as('anon', null, () => rejects(save(lineV1, 3), 'permission denied'))
    equal((await stored()).verses_revision, 3, 'unchanged')
  })

  await check('verses revision: the revision is readable by anyone', () =>
    as('anon', null, async () => {
      equal((await one(`select verses_revision from public.battles where id = $1`, [ids.battle])).verses_revision, 3, 'anon read')
    }),
  )
}
