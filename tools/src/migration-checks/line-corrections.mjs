// Lyric line corrections: approve_line_correction applies a pending 'verse'
// feedback to one line of battles.verses in one transaction.

const lines = [
  { id: 1, uid: 'lc_1', timestamp: 1, roundNumber: 1, speaker: 'FixAlpha', text: 'Mali ang linya' },
  { id: 2, uid: 'lc_2', timestamp: 2, roundNumber: 1, speaker: 'FixAlpha', text: 'Tama na ito' },
]
const tags = [
  { id: 'rt_1', lineId: 1, syllables: [{ word: 'Mali', color: 'red', start: 0, end: 4 }] },
  { id: 'rt_2', lineId: 2, syllables: [{ word: 'Tama', color: 'blue', start: 0, end: 4 }] },
]

const correction = (lineId, lineUid, original, suggested) =>
  JSON.stringify({ lineId, lineUid, original, suggested })

export default async ({ db, as, check, rejects, equal, one, users }) => {
  const ids = {}
  const stored = () => one(`select verses, rhyme_tags, verses_revision from public.battles where id = $1`, [ids.battle])
  const status = async (id) => (await one(`select status from public.feedbacks where id = $1`, [id])).status
  const addFeedback = async (content, page = 'verse') =>
    (
      await one(
        `insert into public.feedbacks (page, page_id, content, ip_address, created_by) values ($1, $2, $3, '10.9.9.9', $4) returning id`,
        [page, ids.battle, content, ids.author],
      )
    ).id
  const approve = (id) => db.query(`select public.approve_line_correction($1) as r`, [id])

  await check('line corrections: seed a battle with lines and rhyme tags', async () => {
    ids.author = (await one(`insert into auth.users (email) values ('fixer@example.com') returning id`)).id
    await as('authenticated', users.admin, async () => {
      const alpha = (await one(`insert into public.emcees (alias) values ('FixAlpha') returning id`)).id
      const bravo = (await one(`insert into public.emcees (alias) values ('FixBravo') returning id`)).id
      const battle = await one(`select * from public.save_battle(null, $1, $2, $3)`, [
        JSON.stringify({ name: 'FixAlpha vs FixBravo', type: 'ONE_VS_ONE', promo: false, youtube_video_urls: ['https://www.youtube.com/watch?v=fixfixfix01'] }),
        [alpha, bravo],
        [alpha],
      ])
      ids.battle = battle.id
      await db.query(`select public.save_battle_verses($1, $2, $3)`, [ids.battle, JSON.stringify(lines), JSON.stringify(tags)])
    })
  })

  await check('line corrections: plain users and anon cannot approve', async () => {
    const id = await addFeedback(correction(1, 'lc_1', 'Mali ang linya', 'Tama ang linya'))
    await as('authenticated', users.fan, () => rejects(approve(id), 'line_correction_forbidden'))
    await as('anon', null, () => rejects(approve(id), 'permission denied'))
    equal(await status(id), 'pending', 'still pending')
    ids.first = id
  })

  await check('line corrections: approving replaces the line, drops its rhyme tags, bumps the revision', async () => {
    const before = (await stored()).verses_revision
    await as('authenticated', users.admin, async () => {
      equal((await approve(ids.first)).rows[0].r, before + 1, 'returns the new revision')
    })
    const row = await stored()
    equal(row.verses[0].text, 'Tama ang linya', 'line 1 corrected')
    equal(row.verses[1].text, 'Tama na ito', 'line 2 untouched')
    equal(row.rhyme_tags.map((tag) => tag.id), ['rt_2'], 'only line 1 tags removed')
    equal(await status(ids.first), 'approved', 'feedback approved')
    const line = await one(`select text from public.battle_lines where battle_id = $1 and line_id = 1`, [ids.battle])
    equal(line.text, 'Tama ang linya', 'battle_lines rebuilt')
  })

  await check('line corrections: an approved correction cannot be approved again', () =>
    as('authenticated', users.admin, () => rejects(approve(ids.first), 'line_correction_not_pending')),
  )

  await check('line corrections: a stale correction is refused and changes nothing', async () => {
    const id = await addFeedback(correction(1, 'lc_1', 'Mali ang linya', 'Iba pa'))
    const before = await stored()
    await as('authenticated', users.admin, () => rejects(approve(id), 'line_correction_stale'))
    const after = await stored()
    equal(after.verses_revision, before.verses_revision, 'revision unchanged')
    equal(after.verses[0].text, 'Tama ang linya', 'line unchanged')
    equal(await status(id), 'pending', 'still pending')
  })

  await check('line corrections: a line without a uid is matched by id', async () => {
    const id = await addFeedback(correction(2, null, 'Tama na ito', 'Tama na talaga ito'))
    await as('authenticated', users.admin, () => approve(id))
    equal((await stored()).verses[1].text, 'Tama na talaga ito', 'line 2 corrected')
  })

  await check('line corrections: malformed, unchanged and non-verse feedback is refused', async () => {
    const malformed = await addFeedback('not json')
    const unchanged = await addFeedback(correction(2, 'lc_2', 'Tama na talaga ito', '  Tama na talaga ito '))
    const battleFeedback = await addFeedback('Typo in round 2', 'battle')
    await as('authenticated', users.admin, async () => {
      await rejects(approve(malformed), 'line_correction_invalid')
      await rejects(approve(unchanged), 'line_correction_invalid')
      await rejects(approve(battleFeedback), 'line_correction_not_found')
      await rejects(approve('fdb_missing'), 'line_correction_not_found')
    })
  })

  const update = (id, suggested) => db.query(`select public.update_line_correction($1, $2) as r`, [id, suggested])
  const content = async (id) => JSON.parse((await one(`select content from public.feedbacks where id = $1`, [id])).content)

  await check('line corrections: the author changes a pending correction in place', async () => {
    ids.editable = await addFeedback(correction(2, 'lc_2', 'Tama na talaga ito', 'Tama na iyan'))
    await as('authenticated', ids.author, () => update(ids.editable, '  Tama na yan '))
    equal(
      await content(ids.editable),
      { lineId: 2, lineUid: 'lc_2', original: 'Tama na talaga ito', suggested: 'Tama na yan' },
      'only the suggestion changes',
    )
    equal(await status(ids.editable), 'pending', 'still pending')
  })

  await check('line corrections: an update follows the rules of a new correction', () =>
    as('authenticated', ids.author, async () => {
      await rejects(update(ids.editable, '  '), 'line_correction_invalid')
      await rejects(update(ids.editable, 'x'.repeat(1001)), 'line_correction_invalid')
      await rejects(update(ids.editable, ' Tama na talaga ito '), 'line_correction_invalid')
    }),
  )

  await check('line corrections: only the author can update, and only a pending line correction', async () => {
    await as('authenticated', users.fan, () => rejects(update(ids.editable, 'Iba'), 'line_correction_not_pending'))
    await as('authenticated', users.admin, () => rejects(update(ids.editable, 'Iba'), 'line_correction_not_pending'))
    await as('anon', null, () => rejects(update(ids.editable, 'Iba'), 'permission denied'))
    const battleFeedback = await addFeedback('Typo in round 2', 'battle')
    const stale = await addFeedback(correction(1, 'lc_1', 'Mali ang linya', 'Iba pa'))
    await as('authenticated', ids.author, async () => {
      await rejects(update(ids.first, 'Iba'), 'line_correction_not_pending')
      await rejects(update(battleFeedback, 'Iba'), 'line_correction_not_pending')
      await rejects(update(stale, 'Iba'), 'line_correction_stale')
    })
    equal((await content(ids.editable)).suggested, 'Tama na yan', 'unchanged')
  })

  await check('line corrections: approving a text the admin did not review is refused', async () => {
    const approveReviewed = (suggested) =>
      db.query(`select public.approve_line_correction($1, $2) as r`, [ids.editable, suggested])
    await as('authenticated', users.admin, async () => {
      await rejects(approveReviewed('Tama na iyan'), 'line_correction_changed')
      equal(await status(ids.editable), 'pending', 'still pending')
      await approveReviewed('Tama na yan')
    })
    equal((await stored()).verses[1].text, 'Tama na yan', 'the reviewed text is applied')
  })
}
