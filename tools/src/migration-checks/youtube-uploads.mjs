// New battle uploads on the watched channels (openspec change youtube-upload-watch).

export default async ({ db, as, check, rejects, equal, one, users }) => {
  const pending = async () =>
    (await db.query(`select youtube_id, dismissed from public.youtube_uploads_pending order by published_at desc`)).rows
  const waiting = async () => (await pending()).filter((row) => !row.dismissed).map((row) => row.youtube_id)
  const add = (id, day) =>
    db.query(
      `insert into public.youtube_uploads (youtube_id, channel_id, channel_name, title, published_at)
       values ($1, 'UC_test', 'FlipTop', 'FlipTop - A vs B', $2) on conflict (youtube_id) do nothing`,
      [id, `2026-12-${day}T00:00:00Z`],
    )
  const [first, second, third] = ['ytuCheck_01', 'ytuCheck_02', 'ytuCheck_03']

  await check('youtube uploads: only the service role adds them', async () => {
    await as('service_role', null, async () => {
      await add(first, '01')
      await add(second, '02')
      await add(third, '03')
    })
    for (const [role, user] of [['anon', null], ['authenticated', users.fan], ['authenticated', users.admin]]) {
      await as(role, user, () => rejects(add('ytuCheck_04', '04'), 'permission denied'))
    }
  })

  await check('youtube uploads: admins read them, users and visitors do not', async () => {
    await as('authenticated', users.admin, async () => equal(await waiting(), [third, second, first], 'admin list'))
    await as('authenticated', users.fan, async () => {
      equal(await pending(), [], 'user list')
      equal((await db.query(`select id from public.youtube_uploads`)).rows, [], 'user table')
      const { rows } = await db.query(`update public.youtube_uploads set dismissed_at = now() returning id`)
      equal(rows, [], 'user dismissal')
    })
    await as('anon', null, () => rejects(pending(), 'permission denied'))
  })

  await check('youtube uploads: an admin dismisses and restores, and changes nothing else', () =>
    as('authenticated', users.admin, async () => {
      const row = () =>
        one(`select dismissed_by, dismissed_at > '2026-01-01' as stamped from public.youtube_uploads where youtube_id = $1`, [first])
      const set = (value) => db.query(`update public.youtube_uploads set dismissed_at = $2 where youtube_id = $1`, [first, value])
      await set('2000-01-01T00:00:00Z')
      equal(await row(), { dismissed_by: users.admin, stamped: true }, 'stamped by the server')
      equal(await waiting(), [third, second], 'after dismissing')
      await set(null)
      equal((await row()).dismissed_by, null, 'cleared')
      equal(await waiting(), [third, second, first], 'after restoring')
      await rejects(db.query(`update public.youtube_uploads set title = 'x'`), 'permission denied')
      await rejects(db.query(`delete from public.youtube_uploads`), 'permission denied')
    }),
  )

  await check('youtube uploads: finding one again keeps its first-found time and dismissal', async () => {
    const row = () => one(`select first_seen_at::text, dismissed_at::text from public.youtube_uploads where youtube_id = $1`, [first])
    await as('authenticated', users.admin, () =>
      db.query(`update public.youtube_uploads set dismissed_at = now() where youtube_id = $1`, [first]),
    )
    const before = await row()
    await as('service_role', null, () => add(first, '09'))
    equal(await row(), before, 'unchanged')
  })

  await check('youtube uploads: a battle using the video, in any of its links, takes it off the list', async () => {
    const insert = (name, urls) =>
      one(`insert into public.battles (name, type, youtube_video_urls) values ($1, 'ONE_VS_ONE', $2) returning id`, [name, urls])
    const main = await insert('Upload Check Main', [`https://www.youtube.com/watch?v=${second}`])
    const later = await insert('Upload Check Later', ['https://www.youtube.com/watch?v=ytuOther_01', `https://youtu.be/${third}?t=5`])
    await as('authenticated', users.admin, async () => equal(await waiting(), [], 'both used'))
    await db.query(`delete from public.battles where id = any($1)`, [[main.id, later.id]])
    await as('authenticated', users.admin, async () => equal(await waiting(), [third, second], 'battles deleted'))
    await db.query(`delete from public.youtube_uploads`)
  })
}
