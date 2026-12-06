// battle_lines is most of the database (issue #13). It keeps no stored tsvector
// and no standalone uid index; verse search uses an expression index instead.
const rpc = async (db, fn, args = []) => {
  const placeholders = args.map((_, index) => `$${index + 1}`).join(', ')
  return (await db.query(`select public.${fn}(${placeholders}) as r`, args)).rows[0].r
}

const annotateSql = `insert into public.line_annotations (battle_id, line_uid, line_id, start_index, end_index, body) values ($1, $2, 1, 0, 4, 'Note')`

export default async ({ db, as, check, equal, one, rejects, users }) => {
  const ids = {}

  await check('battle_lines storage: no stored tsvector or uid index, expression index present', async () => {
    const columns = (
      await db.query(`select column_name from information_schema.columns where table_schema = 'public' and table_name = 'battle_lines' order by ordinal_position`)
    ).rows.map((row) => row.column_name)
    equal(columns, ['battle_id', 'line_id', 'uid', 'timestamp', 'round_number', 'speaker', 'text'], 'battle_lines columns')
    const indexes = Object.fromEntries(
      (await db.query(`select indexname, indexdef from pg_indexes where schemaname = 'public' and tablename = 'battle_lines'`)).rows.map((row) => [row.indexname, row.indexdef]),
    )
    equal(Object.keys(indexes).sort(), ['battle_lines_pkey', 'battle_lines_search_expr_idx', 'battle_lines_text_trgm_idx'], 'battle_lines indexes')
    if (!/using gin \(to_tsvector\('simple'::regconfig, \(\(speaker \|\| ' '::text\) \|\| text\)\)\)/i.test(indexes.battle_lines_search_expr_idx)) {
      throw new Error(`unexpected expression index: ${indexes.battle_lines_search_expr_idx}`)
    }
    for (const fn of ['web_search_battles', 'web_search_lines']) {
      const row = await one(`select prosecdef, prosrc from pg_proc where oid = to_regproc('public.${fn}')`)
      equal(row.prosecdef, true, `${fn} security definer`)
      if (!row.prosrc.includes(`to_tsvector('simple'::regconfig, bl.speaker || ' ' || bl.text)`)) {
        throw new Error(`${fn} does not match on the indexed expression`)
      }
    }
  })

  await check('battle_lines storage: verse search and line lookups still work', async () => {
    await as('authenticated', users.admin, async () => {
      const alpha = (await one(`insert into public.emcees (alias) values ('SlimAlpha') returning id`)).id
      const bravo = (await one(`insert into public.emcees (alias) values ('SlimBravo') returning id`)).id
      const battle = await one(`select * from public.save_battle(null, $1, $2, $3)`, [
        JSON.stringify({ name: 'SlimAlpha vs SlimBravo', type: 'ONE_VS_ONE', promo: false, youtube_video_urls: ['https://www.youtube.com/watch?v=slimslims01'] }),
        [alpha, bravo],
        [alpha],
      ])
      ids.battle = battle.id
      const verses = [
        { id: 1, uid: 'slm_1', timestamp: 1, roundNumber: 1, speaker: 'SlimAlpha', text: 'Bulalakaw sa gabi' },
        { id: 2, uid: 'slm_2', timestamp: 2, roundNumber: 1, speaker: 'SlimBravo', text: 'Tahimik na ilog' },
      ]
      await db.query(`select public.save_battle_verses($1, $2)`, [ids.battle, JSON.stringify(verses)])
      await db.query(`update public.battles set status = 'PUBLISHED' where id = $1`, [ids.battle])
    })
    await as('anon', null, async () => {
      const prefix = await rpc(db, 'web_search_lines', ['bulala', null, 8, 0])
      equal(prefix.hits.map((hit) => hit.lineUid), ['slm_1'], 'word-prefix line search')
      const speaker = await rpc(db, 'web_search_lines', ['slimbravo', ids.battle, 8, 0])
      equal(speaker.hits.map((hit) => hit.lineUid), ['slm_2'], 'speaker is searchable')
      const battles = await rpc(db, 'web_search_battles', ['tahimik ilog', 'highest_viewed', null, null, null, 24, 0])
      equal(battles.hits.map((hit) => hit._id), [ids.battle], 'battle search by lyric')
      const found = await one(`select uid, text from public.web_find_line($1, 0, 'slm_2')`, [ids.battle])
      equal(found, { uid: 'slm_2', text: 'Tahimik na ilog' }, 'find line by uid')
    })
    const reader = (await one(`insert into auth.users (email) values ('slim-reader@example.com') returning id`)).id
    await as('authenticated', reader, async () => {
      await db.query(annotateSql, [ids.battle, 'slm_1'])
      await rejects(db.query(annotateSql, [ids.battle, 'slm_9']), 'annotation_line_not_found')
    })
    // Leave no published battle behind for the later home-page checks.
    await as('authenticated', users.superadmin, () => db.query(`delete from public.battles where id = $1`, [ids.battle]))
    equal((await one(`select count(*)::int as n from public.battle_lines where battle_id = $1`, [ids.battle])).n, 0, 'lines go with the battle')
  })
}
