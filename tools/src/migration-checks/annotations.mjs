const insertSql = `insert into public.line_annotations (battle_id, line_uid, line_id, start_index, end_index, body) values ($1, $2, $3, $4, $5, $6) returning id`

export default async ({ db, as, check, rejects, equal, one, users }) => {
  const ids = {}
  const newUser = async (email) => (await one(`insert into auth.users (email) values ($1) returning id`, [email])).id
  const annotate = (battleId, lineUid, lineId, start, end, body = 'Note') =>
    db.query(insertSql, [battleId, lineUid, lineId, start, end, body])

  await check('annotations: seed a battle with lines', () =>
    as('authenticated', users.admin, async () => {
      const alpha = (await one(`insert into public.emcees (alias) values ('AnnAlpha') returning id`)).id
      const bravo = (await one(`insert into public.emcees (alias) values ('AnnBravo') returning id`)).id
      const battle = await one(`select * from public.save_battle(null, $1, $2, $3)`, [
        JSON.stringify({ name: 'AnnAlpha vs AnnBravo', type: 'ONE_VS_ONE', promo: false, youtube_video_urls: ['https://www.youtube.com/watch?v=annannann01'] }),
        [alpha, bravo],
        [alpha],
      ])
      ids.battle = battle.id
      const verses = [
        { id: 1, uid: 'aln_1', timestamp: 1, roundNumber: 1, speaker: 'AnnAlpha', text: 'Tugma sa tugma' },
        { id: 2, uid: 'aln_2', timestamp: 2, roundNumber: 1, speaker: 'AnnAlpha', text: 'Apoy 🔥 sa kanto' },
      ]
      await db.query(`select public.save_battle_verses($1, $2)`, [ids.battle, JSON.stringify(verses)])
    }),
  )

  await check('annotations: must point to a real line and fit inside it', async () => {
    const writer = await newUser('ann-writer@example.com')
    await as('authenticated', writer, async () => {
      await annotate(ids.battle, 'aln_1', 1, 0, 14)
      await rejects(annotate(ids.battle, 'aln_missing', 1, 0, 4), 'annotation_line_not_found')
      await rejects(annotate(ids.battle, 'aln_1', 1, 0, 15), 'annotation_span_out_of_range')
      await annotate(ids.battle, 'aln_2', 2, 0, 'Apoy 🔥 sa kanto'.length)
      await rejects(annotate(ids.battle, 'aln_2', 2, 0, 'Apoy 🔥 sa kanto'.length + 1), 'annotation_span_out_of_range')
      await rejects(annotate(ids.battle, 'aln_1', 1, 0, 4, 'x'.repeat(1001)), 'line_annotations_body_check')
      await annotate(ids.battle, 'aln_1', 1, 0, 4, 'x'.repeat(1000))
      const own = await one(`select id from public.line_annotations where created_by = $1 limit 1`, [writer])
      await rejects(db.query(`update public.line_annotations set line_uid = 'aln_missing' where id = $1`, [own.id]), 'annotation_line_not_found')
      await db.query(`update public.line_annotations set body = 'Edited' where id = $1`, [own.id])
    })
  })

  await check('annotations: only the author or an admin edits or deletes, and the list names the author', async () => {
    const author = await newUser('ann-owner@example.com')
    const other = await newUser('ann-other@example.com')
    const note = await as('authenticated', author, () => one(`${insertSql}`, [ids.battle, 'aln_1', 1, 0, 4, 'Mine']))
    await as('authenticated', other, async () => {
      equal((await db.query(`update public.line_annotations set body = 'Hijack' where id = $1 returning id`, [note.id])).rows.length, 0, 'other user update')
      equal((await db.query(`delete from public.line_annotations where id = $1 returning id`, [note.id])).rows.length, 0, 'other user delete')
    })
    await as('authenticated', author, async () => {
      equal((await db.query(`update public.line_annotations set body = 'Edited', start_index = 0, end_index = 5 where id = $1 returning id`, [note.id])).rows.length, 1, 'author update')
    })
    await as('anon', null, async () => {
      const notes = (await db.query(`select public.web_battle_annotations($1) as r`, [ids.battle])).rows[0].r
      const listed = notes.find((n) => n._id === note.id)
      equal(listed.authorId, author, 'authorId')
      equal(listed.body, 'Edited', 'edited body')
    })
    await as('authenticated', users.admin, async () => {
      equal((await db.query(`update public.line_annotations set body = 'Admin edit' where id = $1 returning id`, [note.id])).rows.length, 1, 'admin update')
    })
    await as('authenticated', author, async () => {
      equal((await db.query(`delete from public.line_annotations where id = $1 returning id`, [note.id])).rows.length, 1, 'author delete')
    })
  })

  await check('annotations: at most 30 an hour per user', async () => {
    const spammer = await newUser('ann-hourly@example.com')
    await as('authenticated', spammer, async () => {
      for (let i = 0; i < 30; i += 1) await annotate(ids.battle, 'aln_1', 1, 0, 4)
      await rejects(annotate(ids.battle, 'aln_1', 1, 0, 4), 'annotation_hourly_limit')
    })
    await db.exec(`alter table public.line_annotations disable trigger user`)
    await db.query(`update public.line_annotations set created_at = now() - interval '61 minutes' where created_by = $1`, [spammer])
    await db.exec(`alter table public.line_annotations enable trigger user`)
    await as('authenticated', spammer, () => annotate(ids.battle, 'aln_1', 1, 0, 4))
  })

  await check('annotations: at most 500 in total per user', async () => {
    const prolific = await newUser('ann-total@example.com')
    await db.query(
      `insert into public.line_annotations (battle_id, line_uid, line_id, start_index, end_index, body, created_by, created_at)
       select $1, 'aln_1', 1, 0, 4, 'Old', $2, now() - interval '2 days' from generate_series(1, 499)`,
      [ids.battle, prolific],
    )
    await as('authenticated', prolific, async () => {
      await annotate(ids.battle, 'aln_1', 1, 0, 4)
      await rejects(annotate(ids.battle, 'aln_1', 1, 0, 4), 'annotation_total_limit')
    })
  })

  await check('annotations: admins and server-side writes are not limited', async () => {
    await as('authenticated', users.admin, async () => {
      for (let i = 0; i < 31; i += 1) await annotate(ids.battle, 'aln_2', 2, 0, 4)
    })
    await db.query(
      `insert into public.line_annotations (battle_id, line_uid, line_id, start_index, end_index, body, created_by)
       select $1, 'aln_1', 1, 0, 4, 'Import', $2 from generate_series(1, 31)`,
      [ids.battle, users.fan],
    )
    await rejects(
      db.query(`insert into public.line_annotations (battle_id, line_uid, line_id, start_index, end_index, body) values ($1, 'aln_missing', 1, 0, 4, 'Import')`, [ids.battle]),
      'annotation_line_not_found',
    )
  })

  await check('annotations: a battle page gets the 500 newest, oldest first', async () => {
    const total = (await one(`select count(*)::int as n from public.line_annotations where battle_id = $1`, [ids.battle])).n
    if (total <= 500) throw new Error(`expected more than 500 annotations, got ${total}`)
    const newest = (await db.query(`select id from public.line_annotations where battle_id = $1 order by created_at desc, id desc limit 500`, [ids.battle])).rows.map((r) => r.id).reverse()
    await as('anon', null, async () => {
      const notes = (await db.query(`select public.web_battle_annotations($1) as r`, [ids.battle])).rows[0].r
      equal(notes.map((n) => n._id), newest, '500 newest, oldest first')
    })
    await db.query(`delete from public.line_annotations where battle_id = $1`, [ids.battle])
  })
}
