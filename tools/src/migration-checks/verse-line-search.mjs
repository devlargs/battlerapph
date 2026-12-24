const rpc = async (db, fn, args = []) => {
  const placeholders = args.map((_, index) => `$${index + 1}`).join(', ')
  return (await db.query(`select public.${fn}(${placeholders}) as r`, args)).rows[0].r
}

const page = (db, query, cursor = null, limit = 20) =>
  rpc(db, 'web_search_verse_lines', [query, cursor?.battleId ?? null, cursor?.lineId ?? null, limit])

const allPages = async (db, query, limit) => {
  const seen = []
  let result = await page(db, query, null, limit)
  seen.push(...result.hits.map((hit) => hit._id))
  for (let guard = 0; result.nextCursor && guard < 50; guard += 1) {
    result = await page(db, query, result.nextCursor, limit)
    seen.push(...result.hits.map((hit) => hit._id))
  }
  return seen
}

const verse = (id, text, speaker = 'SPEAKER_03') => ({ id, uid: `vls_${id}`, timestamp: id, roundNumber: 1, speaker, text })

export default async ({ db, as, check, equal, one, users }) => {
  const ids = {}
  const lineCount = async (word) =>
    Number((await one(`select line_count from public.lyric_words where word = $1`, [word]))?.line_count ?? 0)

  await check('verse line search: seed two battles that spit the same word', () =>
    as('authenticated', users.admin, async () => {
      const save = async (name, video) =>
        (
          await one(`select * from public.save_battle(null, $1, $2, $3)`, [
            JSON.stringify({ name, type: 'ONE_VS_ONE', promo: false, youtube_video_urls: [`https://www.youtube.com/watch?v=${video}`] }),
            [ids.alpha, ids.bravo],
            [ids.alpha],
          ])
        ).id
      ids.alpha = (await one(`insert into public.emcees (alias) values ('VlsAlpha') returning id`)).id
      ids.bravo = (await one(`insert into public.emcees (alias) values ('VlsBravo') returning id`)).id
      ids.popular = await save('VlsAlpha vs VlsBravo', 'vlsvlsvls01')
      ids.quiet = await save('VlsBravo vs VlsAlpha', 'vlsvlsvls02')
      await db.query(`select public.save_battle_verses($1, $2)`, [
        ids.popular,
        JSON.stringify([
          verse(1, 'Vlstangina mo pare'),
          verse(2, 'walang tugma dito'),
          verse(3, 'vlstangina, vlstanginamo talaga'),
          verse(4, 'isa pang vlstangina'),
        ]),
      ])
      await db.query(`select public.save_battle_verses($1, $2)`, [
        ids.quiet,
        JSON.stringify([verse(1, 'vlstangina ulit'), verse(2, 'tahimik lang', 'Vlsspeakeronly')]),
      ])
    }),
  )

  await as('service_role', null, async () => {
    await db.query(`update public.battles set youtube_views = 500 where id = $1`, [ids.popular])
    await db.query(`update public.battles set youtube_views = 5 where id = $1`, [ids.quiet])
  })

  await check('verse line search: pages through every line, most viewed battle first, no repeats', () =>
    as('anon', null, async () => {
      const first = await page(db, 'vlstangina', null, 2)
      equal(first.hits.map((hit) => [hit.battleId, hit.lineId]), [[ids.popular, 1], [ids.popular, 3]], 'first page')
      equal(first.hits[0].battleName, 'VlsAlpha vs VlsBravo', 'battle name')
      equal('speaker' in first.hits[0], false, 'no speaker label')
      equal([first.totalLines, first.totalBattles], [5, 2], 'totals: one line holds two words with the prefix, so lines are about')
      equal(first.nextCursor, { battleId: ids.popular, lineId: 3 }, 'cursor')
      const ordered = await allPages(db, 'vlstangina', 2)
      equal(ordered, ['vls_1', 'vls_3', 'vls_4'].map((uid) => `${ids.popular}_${uid}`).concat(`${ids.quiet}_vls_1`), 'every line once')
      const last = await page(db, 'vlstangina', { battleId: ids.quiet, lineId: 1 }, 2)
      equal([last.hits.length, last.nextCursor, last.totalLines, last.totalBattles], [0, null, null, null], 'end of results')
    }),
  )

  await check('verse line search: two characters minimum, text only, every word must match', () =>
    as('anon', null, async () => {
      equal((await page(db, 'v')).hits, [], 'one character')
      equal((await page(db, '   ')).hits, [], 'blank')
      equal((await page(db, 'vlsspeakeronly')).hits, [], 'speaker label is not searched')
      equal((await page(db, 'vlstangina pare')).hits.map((hit) => hit.lineId), [1], 'words in the same line')
      equal((await page(db, 'vlstangina pare')).totalLines, null, 'no line total for several words')
      equal((await page(db, 'vlstangina zzqqvls')).hits, [], 'unknown word')
      const fn = await one(`select prosecdef from pg_proc where oid = to_regproc('public.web_search_verse_lines')`)
      equal(fn.prosecdef, true, 'security definer')
    }),
  )

  await check('verse line search: word line counts follow saves and deletes', async () => {
    equal(await lineCount('vlstangina'), 4, 'after seeding')
    await as('authenticated', users.admin, () =>
      db.query(`select public.save_battle_verses($1, $2)`, [ids.popular, JSON.stringify([verse(1, 'Vlstangina mo pare')])]),
    )
    equal(await lineCount('vlstangina'), 2, 'after removing lines')
    equal(await lineCount('vlstanginamo'), 0, 'word gone')
    await as('authenticated', users.superadmin, () => db.query(`delete from public.battles where id = $1`, [ids.quiet]))
    equal(await lineCount('vlstangina'), 1, 'after deleting a battle')
  })
}
