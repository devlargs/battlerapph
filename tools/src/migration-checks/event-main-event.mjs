// An event has at most one main event: one of its own battles, never a later part.
export default async ({ db, as, check, equal, one, users: { admin, fan } }) => {
  const ids = {}
  let video = 0
  const save = (id, battle) =>
    one(`select * from public.save_battle($1, $2, $3, $4)`, [
      id,
      JSON.stringify({
        ...(id ? {} : { type: 'ONE_VS_ONE', promo: false }),
        youtube_video_urls: [`https://www.youtube.com/watch?v=mainevent${String(++video).padStart(2, '0')}`],
        ...battle,
      }),
      [ids.a, ids.b],
      battle.part_of ? [] : [ids.a],
    ])
  const mainOf = async (eventId) =>
    (await db.query(`select id from public.battles where event_id = $1 and is_main_event`, [eventId])).rows.map((row) => row.id)
  const asAdmin = (run) => () => as('authenticated', admin, run)

  await check('main event: a new battle is not the main event unless asked', asAdmin(async () => {
    ids.event = (await one(`insert into public.events (name, date, is_complete) values ('Main Event Night', '2010-06-01', true) returning id`)).id
    ids.other = (await one(`insert into public.events (name, date, is_complete) values ('Main Event Other', '2010-07-01', true) returning id`)).id
    ids.a = (await one(`insert into public.emcees (alias) values ('MainEventA') returning id`)).id
    ids.b = (await one(`insert into public.emcees (alias) values ('MainEventB') returning id`)).id
    ids.one = (await save(null, { name: 'MainEvent One', event_id: ids.event })).id
    equal(await mainOf(ids.event), [], 'none yet')
    ids.two = (await save(null, { name: 'MainEvent Two', event_id: ids.event, is_main_event: true })).id
    equal(await mainOf(ids.event), [ids.two], 'created as main event')
  }))

  await check('main event: setting another replaces it, by save or by a plain update', asAdmin(async () => {
    await db.query(`update public.battles set is_main_event = true where id = $1`, [ids.one])
    equal(await mainOf(ids.event), [ids.one], 'replaced by update')
    await save(ids.two, { is_main_event: true })
    equal(await mainOf(ids.event), [ids.two], 'replaced by save')
    await save(ids.two, { name: 'MainEvent Two' })
    equal(await mainOf(ids.event), [ids.two], 'kept when not sent')
    await save(ids.two, { is_main_event: false })
    equal(await mainOf(ids.event), [], 'removed')
  }))

  await check('main event: moving a battle leaves the other event alone unless asked', asAdmin(async () => {
    ids.three = (await save(null, { name: 'MainEvent Three', event_id: ids.other, is_main_event: true })).id
    await save(ids.two, { is_main_event: true })
    await save(ids.two, { event_id: ids.other })
    equal(await mainOf(ids.event), [], 'old event has none')
    equal(await mainOf(ids.other), [ids.three], 'other event unchanged')
    await save(ids.two, { event_id: ids.event, is_main_event: true })
    equal(await mainOf(ids.event), [ids.two], 'sent with the move')
  }))

  await check('main event: the website reads it on the event list, the battle page and later parts', async () => {
    const part = await asAdmin(() => save(null, { name: 'MainEvent Two Part 2', event_id: ids.event, part_of: ids.two, part_number: 2 }))()
    await as('anon', null, async () => {
      const list = (await one(`select public.web_event_battles($1) as r`, [ids.event])).r
      equal(list.map((battle) => [battle.name, battle.isMainEvent]), [['MainEvent One', false], ['MainEvent Two', true]], 'event list')
      const detail = async (id) => (await one(`select public.web_battle_detail($1) as r`, [id])).r.isMainEvent
      equal([await detail(ids.one), await detail(ids.two), await detail(part.id)], [false, true, true], 'battle pages')
    })
    await db.query(`delete from public.battles where id = $1`, [part.id])
  })

  await check('main event: a later part cannot be one, and deleting it leaves none', asAdmin(async () => {
    await save(ids.two, { part_of: ids.one, part_number: 2 })
    equal(await mainOf(ids.event), [], 'cleared when linked as a part')
    await db.query(`update public.battles set is_main_event = true where id = $1`, [ids.two])
    equal(await mainOf(ids.event), [], 'a part stays unmarked')
  }))

  await check('main event: anyone can read it, only admins can set it', async () => {
    await as('anon', null, async () => equal(await mainOf(ids.other), [ids.three], 'public read'))
    await as('authenticated', fan, () => db.query(`update public.battles set is_main_event = true where id = $1`, [ids.one]))
    equal(await mainOf(ids.event), [], 'a fan changes nothing')
    await db.query(`delete from public.battles where id = $1`, [ids.three])
    equal(await mainOf(ids.other), [], 'gone with its battle')
  })
}
