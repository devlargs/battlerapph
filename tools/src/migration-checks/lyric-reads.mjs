const rpc = async (db, fn, args = []) => {
  const placeholders = args.map((_, index) => `$${index + 1}`).join(', ')
  return (await db.query(`select public.${fn}(${placeholders}) as r`, args)).rows[0].r
}

const LYRIC_COLUMNS = ['verses', 'rhyme_tags', 'verse', 'verse_clean']

export default async ({ db, as, check, rejects, equal, one, users }) => {
  const ids = {}

  await check('lyric reads: seed a published battle with lines', () =>
    as('authenticated', users.admin, async () => {
      const alpha = (await one(`insert into public.emcees (alias) values ('LyrAlpha') returning id`)).id
      const bravo = (await one(`insert into public.emcees (alias) values ('LyrBravo') returning id`)).id
      const battle = await one(`select * from public.save_battle(null, $1, $2, $3)`, [
        JSON.stringify({ name: 'LyrAlpha vs LyrBravo', type: 'ONE_VS_ONE', promo: false, youtube_video_urls: ['https://www.youtube.com/watch?v=lyrlyrlyr01'] }),
        [alpha, bravo],
        [alpha],
      ])
      ids.battle = battle.id
      const verses = [
        { id: 1, uid: 'lyr_1', timestamp: 1, roundNumber: 1, speaker: 'LyrAlpha', text: 'Kalawakan ng salita' },
        { id: 2, uid: 'lyr_2', timestamp: 2, roundNumber: 1, speaker: 'LyrBravo', text: 'Bagyong kalawakan' },
      ]
      const tags = [{ id: 'rt_1', lineId: 1, syllables: [{ word: 'Kalawakan', color: 'red', start: 0, end: 9 }] }]
      await db.query(`select public.save_battle_verses($1, $2, $3)`, [ids.battle, JSON.stringify(verses), JSON.stringify(tags)])
      await db.query(`update public.battles set status = 'PUBLISHED', verse = 'Kalawakan transcript' where id = $1`, [ids.battle])
    }),
  )

  await check('lyric reads: anon and plain users cannot read lyric columns or lines directly', async () => {
    for (const [role, user] of [['anon', null], ['authenticated', users.fan]]) {
      await as(role, user, async () => {
        for (const column of LYRIC_COLUMNS) {
          await rejects(db.query(`select ${column} from public.battles limit 1`), 'permission denied')
        }
        await rejects(db.query(`select * from public.battles limit 1`), 'permission denied')
        await rejects(db.query(`select text from public.battle_lines limit 1`), 'permission denied')
        await rejects(db.query(`select count(*) from public.battle_lines`), 'permission denied')
      })
    }
  })

  await check('lyric reads: every other battle column stays public', async () => {
    const columns = (
      await db.query(`select column_name from information_schema.columns where table_schema = 'public' and table_name = 'battles' order by ordinal_position`)
    ).rows.map((row) => row.column_name).filter((name) => !LYRIC_COLUMNS.includes(name))
    await as('anon', null, async () => {
      const row = await one(`select ${columns.join(', ')} from public.battles where id = $1`, [ids.battle])
      equal(row.name, 'LyrAlpha vs LyrBravo', 'name readable')
      equal((await one(`select count(*)::int as n from public.battle_records where battle_id = $1`, [ids.battle])).n, 2, 'battle_records readable')
    })
  })

  await check('lyric reads: the site functions still return lyrics to anon', () =>
    as('anon', null, async () => {
      const detail = await rpc(db, 'web_battle_detail', [ids.battle])
      equal(detail.verses.map((line) => line.uid), ['lyr_1', 'lyr_2'], 'detail verses')
      equal(detail.rhymeTags.length, 1, 'detail rhyme tags')
      const lines = await rpc(db, 'web_quick_search_lines', ['kalawakan', 8])
      equal(lines.map((hit) => hit.lineId).sort(), [1, 2], 'line search')
      const battles = await rpc(db, 'web_search_battles', ['kalawakan', 'highest_viewed', null, null, null, 24, 0])
      equal(battles.hits.map((hit) => hit._id), [], 'battle search ignores lyrics')
      const omni = await rpc(db, 'web_omnisearch', ['kalawakan'])
      if (!omni.verses.length) throw new Error('omnisearch returned no verses')
      const recent = await rpc(db, 'web_recent_battles', [50, null, null])
      if (!recent.some((card) => card._id === ids.battle)) throw new Error('recent battles misses the battle')
      const found = await one(`select uid, text from public.web_find_line($1, 2, 'lyr_2')`, [ids.battle])
      equal(found, { uid: 'lyr_2', text: 'Bagyong kalawakan' }, 'find line')
    }),
  )

  await check('lyric reads: admins read lyric columns through admin_battle_texts', async () => {
    await as('authenticated', users.admin, async () => {
      const row = await one(`select * from public.admin_battle_texts($1)`, [[ids.battle]])
      equal([row.id, row.verse, row.verses.length, row.rhyme_tags.length], [ids.battle, 'Kalawakan transcript', 2, 1], 'admin texts')
      const tooMany = Array.from({ length: 101 }, (_, index) => `btl_${index}`)
      await rejects(db.query(`select * from public.admin_battle_texts($1)`, [tooMany]), 'battle_texts_too_many')
    })
    await as('authenticated', users.fan, () => rejects(db.query(`select * from public.admin_battle_texts($1)`, [[ids.battle]]), 'forbidden'))
    await as('anon', null, () => rejects(db.query(`select * from public.admin_battle_texts($1)`, [[ids.battle]]), 'permission denied'))
  })

  await check('lyric reads: admins still save verses, keeping rhyme tags unless given', async () => {
    await as('authenticated', users.admin, async () => {
      const verses = [{ id: 1, uid: 'lyr_1', timestamp: 1, roundNumber: 1, speaker: 'LyrAlpha', text: 'Kalawakan ulit' }]
      await db.query(`select public.save_battle_verses($1, $2)`, [ids.battle, JSON.stringify(verses)])
      let row = await one(`select * from public.admin_battle_texts($1)`, [[ids.battle]])
      equal([row.verses.length, row.rhyme_tags.length], [1, 1], 'rhyme tags kept')
      await db.query(`select public.save_battle_verses($1, $2, '[]')`, [ids.battle, JSON.stringify(verses)])
      row = await one(`select * from public.admin_battle_texts($1)`, [[ids.battle]])
      equal(row.rhyme_tags, null, 'rhyme tags cleared')
      await db.query(`update public.battles set verse = 'Edited transcript' where id = $1`, [ids.battle])
    })
    equal((await one(`select verse from public.battles where id = $1`, [ids.battle])).verse, 'Edited transcript', 'admin edits the transcript')
  })

  await check('lyric reads: save_battle stays admin-only and keeps the transcript', async () => {
    const emcees = (await db.query(`select emcee_id from public.battle_emcees where battle_id = $1 order by position`, [ids.battle])).rows.map((row) => row.emcee_id)
    const call = () => db.query(`select id from public.save_battle($1, $2, $3, $4)`, [ids.battle, JSON.stringify({ hashtags: ['lyr'] }), emcees, [emcees[0]]])
    await as('authenticated', users.fan, () => rejects(call(), 'forbidden'))
    await as('anon', null, () => rejects(call(), 'forbidden'))
    await as('authenticated', users.admin, () => call())
    const row = await one(`select verse, hashtags from public.battles where id = $1`, [ids.battle])
    equal([row.verse, row.hashtags], ['Edited transcript', ['lyr']], 'saved without losing the transcript')
  })

  // Leave no published battle behind for the later home-page checks.
  await check('lyric reads: clean up', () =>
    as('authenticated', users.superadmin, () => db.query(`delete from public.battles where id = $1`, [ids.battle])),
  )
}
