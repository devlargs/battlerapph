// Public search does a bounded amount of work per call (issue #14).
// The search box ranks a capped set of candidate lines, the battles list does
// not match on lyrics at all (battles-search-alias-only), and the unbounded
// web_search_lines is not callable with the public key.
const rpc = async (db, fn, args = []) => {
  const placeholders = args.map((_, index) => `$${index + 1}`).join(', ')
  return (await db.query(`select public.${fn}(${placeholders}) as r`, args)).rows[0].r
}

const battleSearch = (db, query) => rpc(db, 'web_search_battles', [query, 'highest_viewed', null, null, null, 24, 0])
const hitIds = (result) => result.hits.map((hit) => hit._id)

export default async ({ db, as, check, rejects, equal, one, users }) => {
  const ids = {}
  const words = async () =>
    (
      await db.query(
        `select lw.word from public.battle_lyric_words b cross join unnest(b.word_ids) i join public.lyric_words lw on lw.id = i where b.battle_id = $1 order by 1`,
        [ids.battle],
      )
    ).rows.map((row) => row.word)

  await check('site search: seed a battle whose name says nothing about its lyrics', () =>
    as('authenticated', users.admin, async () => {
      const alpha = (await one(`insert into public.emcees (alias) values ('QsAlpha') returning id`)).id
      const bravo = (await one(`insert into public.emcees (alias) values ('QsBravo') returning id`)).id
      const battle = await one(`select * from public.save_battle(null, $1, $2, $3)`, [
        JSON.stringify({ name: 'QsAlpha vs QsBravo', type: 'ONE_VS_ONE', promo: false, youtube_video_urls: ['https://www.youtube.com/watch?v=qsqsqsqsq01'] }),
        [alpha, bravo],
        [alpha],
      ])
      ids.battle = battle.id
      const verses = [
        { id: 1, uid: 'qs_1', timestamp: 1, roundNumber: 1, speaker: 'QsAlpha', text: 'Malakas ang ulan ngayon' },
        { id: 2, uid: 'qs_2', timestamp: 2, roundNumber: 1, speaker: 'QsBravo', text: 'Dala ko ang payong' },
        { id: 3, uid: 'qs_3', timestamp: 3, roundNumber: 1, speaker: 'QsAlpha', text: 'Kumukulot ang buhok' },
      ]
      await db.query(`select public.save_battle_verses($1, $2)`, [ids.battle, JSON.stringify(verses)])
      await db.query(`update public.battles set status = 'PUBLISHED' where id = $1`, [ids.battle])
    }),
  )

  await check('site search: the word index holds each battle word once and is closed to clients', async () => {
    equal(await words(), ['ang', 'buhok', 'dala', 'ko', 'kumukulot', 'malakas', 'ngayon', 'payong', 'qsalpha', 'qsbravo', 'ulan'], 'battle words')
    const collation = await one(`select collation_name from information_schema.columns where table_schema = 'public' and table_name = 'lyric_words' and column_name = 'word'`)
    equal(collation.collation_name, 'C', 'C collation for prefix range scans')
    for (const [role, user] of [['anon', null], ['authenticated', users.fan]]) {
      await as(role, user, async () => {
        for (const table of ['lyric_words', 'battle_lyric_words']) {
          await rejects(db.query(`select count(*) from public.${table}`), 'permission denied')
        }
      })
    }
  })

  await check('site search: the battles list matches battle details, not lyrics', () =>
    as('anon', null, async () => {
      equal(hitIds(await battleSearch(db, 'ulan payong')), [], 'words from different lines')
      equal(hitIds(await battleSearch(db, 'kumuk')), [], 'word prefix')
      equal(hitIds(await battleSearch(db, 'qsalpha')).includes(ids.battle), true, 'alias still matches')
      const source = (await one(`select prosrc from pg_proc where oid = to_regproc('public.web_search_battles')`)).prosrc
      for (const table of ['battle_lines', 'battle_lyric_words', 'lyric_words']) {
        if (source.includes(table)) throw new Error(`web_search_battles still reads ${table}`)
      }
    }),
  )

  await check('site search: a match-up is found in any order, with words around it', async () => {
    const seeded = { emcees: {}, battles: {} }
    await as('authenticated', users.admin, async () => {
      for (const alias of ['Mxloon', 'Mxtips D', 'Mxabra', 'Mxthird', 'Mxaklas']) {
        seeded.emcees[alias] = (await one(`insert into public.emcees (alias) values ($1) returning id`, [alias])).id
      }
      const lineups = [
        ['Mxloon vs Mxtips D', 'ONE_VS_ONE', ['Mxloon', 'Mxtips D'], 1],
        ['Mxloon vs Mxaklas', 'ONE_VS_ONE', ['Mxloon', 'Mxaklas'], 1],
        ['Mxloon/Mxabra vs Mxtips D/Mxthird', 'TWO_VS_TWO', ['Mxloon', 'Mxabra', 'Mxtips D', 'Mxthird'], 2],
      ]
      for (const [index, [name, type, aliases, winners]] of lineups.entries()) {
        const emcees = aliases.map((alias) => seeded.emcees[alias])
        const battle = await one(`select * from public.save_battle(null, $1, $2, $3)`, [
          JSON.stringify({ name, type, promo: false, youtube_video_urls: [`https://www.youtube.com/watch?v=mxmxmxmxm0${index}`] }),
          emcees,
          emcees.slice(0, winners),
        ])
        seeded.battles[name] = battle.id
      }
    })
    const views = { 'Mxloon vs Mxtips D': 10, 'Mxloon vs Mxaklas': 900, 'Mxloon/Mxabra vs Mxtips D/Mxthird': 5 }
    for (const [name, count] of Object.entries(views)) {
      await db.query(`update public.battles set youtube_views = $2 where id = $1`, [seeded.battles[name], count])
    }

    await as('anon', null, async () => {
      const first = async (query) => (await battleSearch(db, query)).hits[0]?.name
      for (const query of [
        'Mxloon vs Mxtips D',
        'mxtips d vs mxloon',
        'Mxloon vs Mxtips D lyrics',
        'Mxloon vs Mxtips D verses',
        'fliptop mxtips d versus mxloon full transcript',
        'mxloon v mxtips d',
        'mxloon mxtips d rap battle',
        'Mxtipz D vs Mxloon',
        'Mxloonie vs Mxtipz D',
      ]) {
        equal(await first(query), 'Mxloon vs Mxtips D', query)
      }
      equal(await first('mxtips d mxthird vs mxloon mxabra lyrics'), 'Mxloon/Mxabra vs Mxtips D/Mxthird', 'teams')
      equal(await first('mxloon lyrics'), 'Mxloon vs Mxaklas', 'one emcee keeps the order by views')
      equal((await battleSearch(db, 'mxloon lyrics')).totalHits, 3, 'every battle of the emcee')
      equal((await battleSearch(db, 'lyrics')).hits.some((hit) => hit.name.startsWith('Mxloon')), false, 'a describing word alone is not dropped')
      const box = await rpc(db, 'web_omnisearch', ['mxloon lyrics'])
      equal(box.emcees.map((hit) => hit.alias), ['Mxloon'], 'emcee in the search box')
      equal(box.battles[0].name, 'Mxloon vs Mxaklas', 'battles in the search box')
    })

    await as('authenticated', users.superadmin, async () => {
      await db.query(`delete from public.battles where id = any ($1)`, [Object.values(seeded.battles)])
      await db.query(`delete from public.emcees where id = any ($1)`, [Object.values(seeded.emcees)])
    })
  })

  await check('site search: the search box ranks a bounded candidate set', () =>
    as('anon', null, async () => {
      const mine = (hits) => hits.filter((hit) => hit.battleId === ids.battle).map((hit) => hit.lineUid)
      const lines = await rpc(db, 'web_quick_search_lines', ['ulan', 8])
      equal(lines.map((hit) => [hit.lineUid, hit.battleSlug, hit.timestamp]), [['qs_1', 'qsalpha-vs-qsbravo', 1]], 'line hit shape')
      equal((await rpc(db, 'web_quick_search_lines', ['ulan', 1000])).length, 1, 'limit is clamped, not an error')
      const ul = await rpc(db, 'web_omnisearch', ['ul'])
      equal(mine(ul.verses), ['qs_1'], 'two letters match word prefixes only (not kumukULot)')
      equal(mine((await rpc(db, 'web_omnisearch', ['ulo'])).verses), ['qs_3'], 'three letters add substrings')
      const one_ = await rpc(db, 'web_omnisearch', ['q'])
      equal(one_.verses, [], 'one letter returns no verses')
      equal(one_.battles.some((hit) => hit._id === ids.battle), true, 'one letter still finds battles')
      equal(await rpc(db, 'web_quick_search_lines', ['   ', 8]), [], 'blank query')
      equal(await rpc(db, 'web_quick_search_lines', ['%_', 8]), [], 'wildcards only')
      const fn = await one(`select prosecdef from pg_proc where oid = to_regproc('public.web_quick_search_lines')`)
      equal(fn.prosecdef, true, 'security definer')
    }),
  )

  await check('site search: the unbounded line search is not callable with the public key', async () => {
    for (const [role, user] of [['anon', null], ['authenticated', users.fan]]) {
      await as(role, user, () => rejects(rpc(db, 'web_search_lines', ['ulan', null, 8, 0]), 'permission denied'))
    }
    const capped = await rpc(db, 'web_search_lines', ['ulan', null, 8, 5000])
    equal(capped.offset, 1000, 'offset capped')
  })

  await check('site search: the word index follows verse edits and deletes', async () => {
    await as('authenticated', users.admin, async () => {
      await db.query(`select public.save_battle_verses($1, $2)`, [
        ids.battle,
        JSON.stringify([{ id: 1, uid: 'qs_9', timestamp: 1, roundNumber: 1, speaker: 'QsBravo', text: 'Bagong taludtod' }]),
      ])
    })
    equal(await words(), ['bagong', 'qsbravo', 'taludtod'], 'words replaced')
    await as('authenticated', users.admin, () => db.query(`update public.battles set verses = null where id = $1`, [ids.battle]))
    equal((await one(`select count(*)::int as n from public.battle_lyric_words where battle_id = $1`, [ids.battle])).n, 0, 'cleared verses drop the row')
    await as('authenticated', users.admin, () => db.query(`select public.save_battle_verses($1, $2)`, [ids.battle, JSON.stringify([{ id: 1, uid: 'qs_1', speaker: 'QsAlpha', text: 'Ulan' }])]))
    // Leave no published battle behind for the later home-page checks.
    await as('authenticated', users.superadmin, () => db.query(`delete from public.battles where id = $1`, [ids.battle]))
    equal((await one(`select count(*)::int as n from public.battle_lyric_words where battle_id = $1`, [ids.battle])).n, 0, 'row goes with the battle')
  })
}
