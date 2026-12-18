// Live battle updates: an admin's battle change is broadcast on the private
// Realtime topic `admin:battles` with only ids and names (never lyrics);
// changes with no caller (service role) are not; only admins may receive on
// the topic or send presence to it.

export default async ({ db, as, check, rejects, equal, one, users: { admin, fan } }) => {
  const messages = async () =>
    (await db.query(`select event, topic, private, payload from realtime.messages order by inserted_at, id`)).rows
  const clear = () => db.query(`delete from realtime.messages`)
  const onTopic = (topic) => db.query(`select set_config('realtime.topic', $1, false)`, [topic])
  const ids = {}

  await check('live updates: an admin battle save broadcasts ids only', async () => {
    await as('authenticated', admin, async () => {
      ids.a = (await one(`insert into public.emcees (alias) values ('LiveA') returning id`)).id
      ids.b = (await one(`insert into public.emcees (alias) values ('LiveB') returning id`)).id
    })
    await clear()
    await as('authenticated', admin, async () => {
      ids.battle = (
        await one(`select id from public.save_battle(null, $1, $2, $3)`, [
          JSON.stringify({ name: 'LiveA vs LiveB', type: 'ONE_VS_ONE', youtube_video_urls: ['https://www.youtube.com/watch?v=liveupd0001'] }),
          [ids.a, ids.b],
          [ids.a],
        ])
      ).id
    })
    const sent = await messages()
    const username = (await one(`select username from public.profiles where id = $1`, [admin])).username
    if (sent.length === 0) throw new Error('no message sent')
    for (const message of sent) {
      equal([message.event, message.topic, message.private], ['battle_changed', 'admin:battles', true], 'envelope')
      equal(Object.keys(message.payload).sort(), ['byId', 'byName', 'id', 'op', 'versesChanged'], 'payload keys')
      equal([message.payload.id, message.payload.byId, message.payload.byName], [ids.battle, admin, username], 'payload')
    }
    equal(sent[0].payload.op, 'insert', 'first op')
  })

  await check('live updates: a verse save is flagged, a stats refresh is not sent', async () => {
    await clear()
    await as('authenticated', admin, () =>
      db.query(`update public.battles set verses_revision = verses_revision + 1, verses = '[]'::jsonb where id = $1`, [ids.battle]),
    )
    const [verseSave] = await messages()
    equal([verseSave.payload.op, verseSave.payload.versesChanged], ['update', true], 'verse save')
    equal('verses' in verseSave.payload, false, 'no lyrics in payload')
    await clear()
    await as('service_role', null, () => db.query(`update public.battles set youtube_views = 99 where id = $1`, [ids.battle]))
    equal((await messages()).length, 0, 'service-role update')
  })

  await check('live updates: only admins receive on or send to admin:battles', async () => {
    await clear()
    await db.query(`select realtime.send('{"id":"x"}'::jsonb, 'battle_changed', 'admin:battles', true)`)
    const visible = async () => (await db.query(`select id from realtime.messages`)).rows.length
    await as('authenticated', admin, async () => {
      await onTopic('admin:battles')
      equal(await visible(), 1, 'admin receives')
      await db.query(`insert into realtime.messages (topic, extension, event) values ('admin:battles', 'presence', 'presence')`)
      await onTopic('other')
      equal(await visible(), 0, 'admin on another topic')
    })
    await as('authenticated', fan, async () => {
      await onTopic('admin:battles')
      equal(await visible(), 0, 'fan receives')
      await rejects(
        db.query(`insert into realtime.messages (topic, extension, event) values ('admin:battles', 'presence', 'presence')`),
        'row-level security',
      )
    })
    await as('anon', null, async () => {
      await onTopic('admin:battles')
      equal(await visible(), 0, 'anon receives')
    })
    await onTopic('')
    await clear()
  })
}
