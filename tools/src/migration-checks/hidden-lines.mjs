// Lines an admin hides stay stored but never reach the public (openspec
// "Hidden lines are not public").
const rpc = async (db, fn, args = []) => {
  const placeholders = args.map((_, index) => `$${index + 1}`).join(', ')
  return (await db.query(`select public.${fn}(${placeholders}) as r`, args)).rows[0].r
}

export default async ({ db, as, check, rejects, equal, one, users }) => {
  const ids = {}
  const line = (id, text, hidden) => ({ id, uid: `hid_${id}`, timestamp: id * 10, roundNumber: 1, speaker: 'HidAlpha', text, ...(hidden ? { hidden: true } : {}) })
  const TEXTS = ['Hidzero bara', 'Hidone bara', 'Hidtwo bara', 'Hidthree bara', 'Hidfour bara']
  const versesHiding = (...hidden) => TEXTS.map((text, id) => line(id, text, hidden.includes(id)))
  const tags = [1, 2].map((lineId) => ({ id: `hid_tag_${lineId}`, lineId, syllables: [{ word: 'bara', color: 'red', start: TEXTS[lineId].length - 4, end: TEXTS[lineId].length }] }))
  const group = (id, startLineId, endLineId) => ({ id, roundNumber: 1, speaker: 'HidAlpha', startLineId, endLineId, startLineUid: `hid_${startLineId}`, endLineUid: `hid_${endLineId}`, label: id, techniques: [] })
  const groups = [group('hid_group_a', 1, 2), group('hid_group_b', 3, 4)]
  const external = (id, target) => ({ id, kind: 'external', externalLabel: 'Source', externalUrl: 'https://example.com', ...target })
  const references = [
    external('hid_ref_1', { scope: 'line', lineId: 1, lineUid: 'hid_1' }),
    external('hid_ref_2', { scope: 'line', lineId: 2, lineUid: 'hid_2' }),
    external('hid_ref_b', { scope: 'verse-group', verseGroupId: 'hid_group_b' }),
  ]
  const save = (battle, verses, extra = [null, null, null]) =>
    as('authenticated', users.admin, () =>
      db.query(`select public.save_battle_verses($1, $2, $3, $4, $5)`, [battle, JSON.stringify(verses), ...extra.map((part) => part && JSON.stringify(part))]),
    )
  const detail = (battle) => as('anon', null, () => rpc(db, 'web_battle_detail', [battle]))
  const isFound = (word) =>
    as('anon', null, async () => {
      const paged = await rpc(db, 'web_search_verse_lines', [word])
      const quick = await rpc(db, 'web_quick_search_lines', [word, 8])
      return [paged.hits.length, paged.totalLines, quick.length]
    })
  const annotate = (uid, lineId) =>
    as('authenticated', users.fan, () =>
      db.query(`insert into public.line_annotations (battle_id, line_uid, line_id, start_index, end_index, body) values ($1, $2, $3, 0, 3, 'Paliwanag')`, [ids.battle, uid, lineId]),
    )

  await check('hidden lines: seed two battles, one quoting the other', async () => {
    await as('authenticated', users.admin, async () => {
      const alpha = (await one(`insert into public.emcees (alias) values ('HidAlpha') returning id`)).id
      const bravo = (await one(`insert into public.emcees (alias) values ('HidBravo') returning id`)).id
      for (const [key, name, video] of [['battle', 'HidAlpha vs HidBravo', 'hidhidhid01'], ['other', 'HidAlpha vs HidBravo 2', 'hidhidhid02']]) {
        const battle = await one(`select * from public.save_battle(null, $1, $2, $3)`, [
          JSON.stringify({ name, type: 'ONE_VS_ONE', promo: false, youtube_video_urls: [`https://www.youtube.com/watch?v=${video}`] }),
          [alpha, bravo],
          [alpha],
        ])
        ids[key] = battle.id
      }
    })
    await save(ids.battle, versesHiding(), [tags, groups, references])
    const target = { scope: 'line', lineId: 0, lineUid: 'oth_0', targetBattleId: ids.battle }
    await save(ids.other, [{ ...line(0, 'Iba ito'), uid: 'oth_0' }], [
      null,
      null,
      [
        { ...target, id: 'hid_quote_line', kind: 'line-reference', targetLineId: 1, targetLineUid: 'hid_1' },
        { ...target, id: 'hid_quote_moved', kind: 'line-reference', targetLineId: 0, targetLineUid: 'hid_1' },
        { ...target, id: 'hid_quote_group', kind: 'line-verse-group', targetVerseGroupId: 'hid_group_a' },
      ],
    ])
    await annotate('hid_1', 1)
  })

  await check('hidden lines: with none hidden everything is public', async () => {
    const battle = await detail(ids.battle)
    equal(battle.verses.length, 5, 'lines')
    equal([battle.rhymeTags.length, battle.verseGroups.length, battle.references.length], [2, 2, 3], 'tags, groups, references')
    equal(await isFound('hidone'), [1, 1, 1], 'searchable')
  })

  await check('hidden lines: a hidden line and what hangs on it leave the public battle', async () => {
    await save(ids.battle, versesHiding(1, 3, 4))
    const battle = await detail(ids.battle)
    equal(battle.verses.map((item) => item.uid), ['hid_0', 'hid_2'], 'lines')
    equal(battle.rhymeTags.map((tag) => tag.id), ['hid_tag_2'], 'rhyme tags')
    equal(battle.verseGroups.map((item) => [item.id, item.startLineId, item.endLineId]), [['hid_group_a', 2, 2]], 'group clamped, empty group gone')
    equal(battle.references.map((item) => item.id), ['hid_ref_2'], 'references')
    equal(/hid(one|three|four)/i.test(JSON.stringify(battle)), false, 'no hidden text in the payload')
  })

  await check('hidden lines: search and annotations do not reach them', async () => {
    equal(await isFound('hidone'), [0, 0, 0], 'hidden line')
    equal(await isFound('hidtwo'), [1, 1, 1], 'shown line')
    await rejects(annotate('hid_1', 1), 'annotation_line_not_found')
  })

  await check('hidden lines: references from another battle quote nothing hidden', async () => {
    const quotes = Object.fromEntries((await detail(ids.other)).references.map((item) => [item.id, item]))
    equal([quotes.hid_quote_line.targetLineText, quotes.hid_quote_line.targetTimestamp], [null, null], 'hidden line')
    equal([quotes.hid_quote_moved.targetLineText, quotes.hid_quote_moved.targetTimestamp], [null, null], 'no neighbour quoted instead')
    equal(quotes.hid_quote_group.targetTimestamp, 20, 'group opens at its first shown line')
  })

  await check('hidden lines: the text stays stored and admins still read it', () =>
    as('authenticated', users.admin, async () => {
      const row = await one(`select * from public.admin_battle_texts($1)`, [[ids.battle]])
      equal(row.verses.map((item) => [item.text, item.hidden === true]), TEXTS.map((text, id) => [text, [1, 3, 4].includes(id)]), 'stored lines')
    }),
  )

  await check('hidden lines: a battle with every line hidden has no transcript', async () => {
    const recent = async () =>
      as('anon', null, async () => (await rpc(db, 'web_recent_battles', [50])).some((battle) => battle._id === ids.battle))
    const publish = () => as('authenticated', users.admin, () => db.query(`update public.battles set status = 'PUBLISHED' where id = $1`, [ids.battle]))
    await publish()
    equal(await recent(), true, 'listed while a line is shown')
    await save(ids.battle, versesHiding(0, 1, 2, 3, 4))
    await publish()
    const battle = await detail(ids.battle)
    equal([battle.verses, battle.verseGroups, battle.references], [[], [], []], 'nothing public')
    equal(await recent(), false, 'not listed')
  })

  await check('hidden lines: showing them again brings everything back', async () => {
    await save(ids.battle, versesHiding())
    const battle = await detail(ids.battle)
    equal([battle.verses.length, battle.rhymeTags.length, battle.verseGroups.length, battle.references.length], [5, 2, 2, 3], 'public again')
    equal(await isFound('hidone'), [1, 1, 1], 'searchable again')
    const annotations = await as('anon', null, () => rpc(db, 'web_battle_annotations', [ids.battle]))
    equal(annotations.map((item) => item.lineUid), ['hid_1'], 'annotation kept')
  })

  // Leave no published battle behind for the later home-page checks.
  await check('hidden lines: clean up', () =>
    as('authenticated', users.superadmin, () => db.query(`delete from public.battles where id = $1`, [ids.battle])),
  )
}
