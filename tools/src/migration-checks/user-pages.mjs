// Public user pages and "Last updated by" (openspec change public-user-feedback).

export default async ({ db, as, check, rejects, equal, one, users }) => {
  const ids = {}
  const page = async (username, limit = 20, offset = 0) =>
    (await one(`select public.web_user_feedback($1, $2, $3) as r`, [username, limit, offset])).r
  const credit = (id) =>
    as('anon', null, async () => (await one(`select public.web_last_updated_by($1) as r`, [id])).r?.username ?? null)
  const add = async (author, kind, pageId, content, field = null, status = 'pending') =>
    (
      await one(
        `insert into public.feedbacks (page, page_id, content, field, status, ip_address, created_by) values ($1, $2, $3, $4, $5, '10.8.8.8', $6) returning id`,
        [kind, pageId, content, field, status, author],
      )
    ).id
  const share = (user, value) =>
    as('authenticated', user, () => db.query(`update public.profiles set show_feedback = $1 where id = $2`, [value, user]))
  const correction = (lineId, lineUid) =>
    JSON.stringify({ lineId, lineUid, original: `line ${lineId}`, suggested: `better ${lineId}` })

  await check('user pages: seed a fan, an emcee and a battle with a hidden line', async () => {
    ids.fan = (await one(`insert into auth.users (email) values ('sharer@example.com') returning id`)).id
    ids.other = (await one(`insert into auth.users (email) values ('quiet@example.com') returning id`)).id
    await db.query(`update public.profiles set username = 'Sharer1' where id = $1`, [ids.fan])
    await as('authenticated', users.superadmin, async () => {
      ids.emcee = (await one(`insert into public.emcees (alias) values ('PageAlpha') returning id`)).id
    })
    ids.battle = (
      await one(
        `insert into public.battles (name, type, verses) values ('PageAlpha vs Nobody', 'ONE_VS_ONE', $1) returning id`,
        [
          JSON.stringify([
            { id: 1, uid: 'up1', speaker: 'PageAlpha', text: 'line 1' },
            { id: 2, uid: 'up2', speaker: 'PageAlpha', text: 'line 2', hidden: true },
          ]),
        ],
      )
    ).id
    ids.bio = await add(ids.fan, 'emcee', ids.emcee, 'A new bio', 'longDescription')
    ids.shown = await add(ids.fan, 'verse', ids.battle, correction(1, 'up1'))
    ids.hidden = await add(ids.fan, 'verse', ids.battle, correction(2, 'up2'))
    ids.byNumber = await add(ids.fan, 'verse', ids.battle, correction(2, null))
    ids.picture = await add(ids.fan, 'emcee', ids.emcee, 'emcee/secret.webp', 'image')
    ids.withdrawn = await add(ids.fan, 'emcee', ids.emcee, 'Never mind', 'alias', 'withdrawn')
  })

  await check('user pages: a new account shares its feedback', async () => {
    equal((await one(`select show_feedback from public.profiles where id = $1`, [ids.fan])).show_feedback, true, 'default')
    equal((await as('anon', null, () => page('sharer1'))).isPublic, true, 'public page')
  })

  await check('user pages: feedback is private once its author turns sharing off', async () => {
    await share(ids.fan, false)
    await as('anon', null, async () => {
      equal(
        await page('sharer1'),
        { username: 'Sharer1', isPublic: false, image: null, firstName: null, lastName: null, props: 0, items: [], totalCount: 0, approvedCount: 0, rejectedCount: 0 },
        'private page',
      )
      equal(await page('nobody-has-this'), null, 'unknown user')
    })
  })

  await check('user pages: only the owner turns sharing on', async () => {
    await as('authenticated', ids.other, () =>
      db.query(`update public.profiles set show_feedback = true where id = $1`, [ids.fan]),
    )
    equal((await one(`select show_feedback from public.profiles where id = $1`, [ids.fan])).show_feedback, false, 'someone else')
    await share(ids.fan, true)
    equal((await one(`select show_feedback from public.profiles where id = $1`, [ids.fan])).show_feedback, true, 'the owner')
  })

  await check('user pages: a shared page leaves out withdrawn items, hidden lines and pictures', () =>
    as('anon', null, async () => {
      const shared = await page('SHARER1')
      equal([shared.isPublic, shared.totalCount, shared.approvedCount], [true, 3, 0], 'counts')
      equal(shared.items.map((item) => item.id).sort(), [ids.bio, ids.shown, ids.picture].sort(), 'items')
      equal(shared.items.find((item) => item.id === ids.picture).content, '', 'no picture address')
      equal(
        Object.keys(shared.items[0]).sort(),
        ['content', 'createdAt', 'field', 'id', 'page', 'pageId', 'status', 'target', 'updatedAt'],
        'nothing else about the sender',
      )
      const paged = await page('sharer1', 2, 2)
      equal([paged.items.length, paged.totalCount], [1, 3], 'second page')
    }),
  )

  await check('user pages: the page carries the avatar, never the email or role', async () => {
    await db.query(`update public.profiles set first_name = 'Ralph', last_name = ' ', image = 'https://cdn.example.com/u.webp' where id = $1`, [ids.fan])
    const shared = await as('anon', null, () => page('sharer1'))
    equal([shared.image, shared.firstName, shared.lastName], ['https://cdn.example.com/u.webp', 'Ralph', null], 'avatar fields')
    equal(
      Object.keys(shared).sort(),
      ['approvedCount', 'firstName', 'image', 'isPublic', 'items', 'lastName', 'props', 'rejectedCount', 'totalCount', 'username'],
      'nothing private',
    )
    await db.query(`update public.profiles set first_name = null, last_name = null, image = null where id = $1`, [ids.fan])
  })

  await check('user pages: visitors still cannot read feedback records', () =>
    as('anon', null, async () => {
      const rows = (await db.query(`select id from public.feedbacks where created_by = $1`, [ids.fan])).rows
      equal(rows, [], 'no rows')
    }),
  )

  await check('user pages: rejected feedback is counted', async () => {
    const setStatus = (status) =>
      as('authenticated', users.superadmin, () =>
        db.query(`update public.feedbacks set status = $2 where id = $1`, [ids.picture, status]),
      )
    await setStatus('rejected')
    const shared = await as('anon', null, () => page('sharer1'))
    equal([shared.totalCount, shared.approvedCount, shared.rejectedCount], [3, 0, 1], 'counts')
    await setStatus('pending')
  })

  await check('last updated by: superadmins are skipped, admins and sharing fans are credited', async () => {
    equal(await credit(ids.emcee), null, 'only a superadmin')
    const admin = (await one(`select username from public.profiles where id = $1`, [users.admin])).username
    await as('authenticated', users.admin, () =>
      db.query(`update public.emcees set short_description = 'x' where id = $1`, [ids.emcee]),
    )
    equal(await credit(ids.emcee), admin, 'the admin')

    await as('authenticated', users.superadmin, () =>
      db.query(`update public.feedbacks set status = 'approved' where id = $1`, [ids.bio]),
    )
    equal(await credit(ids.emcee), 'Sharer1', 'the fan, approved later')
    await share(ids.fan, false)
    equal(await credit(ids.emcee), admin, 'a private fan is not named')
    await share(ids.fan, true)

    await as('authenticated', users.superadmin, () =>
      db.query(`update public.emcees set short_description = 'y' where id = $1`, [ids.emcee]),
    )
    equal(await credit(ids.emcee), 'Sharer1', 'a superadmin edit does not hide the fan')
  })

  await check('last updated by: an approved line correction credits its author on the battle', async () => {
    await as('authenticated', users.admin, () =>
      db.query(`select public.review_line_corrections($1, $2)`, [
        ids.battle,
        JSON.stringify([{ id: ids.shown, decision: 'approve', suggested: 'better 1' }]),
      ]),
    )
    equal(await credit(ids.battle), 'Sharer1', 'author wins over the approving admin')
    equal(await credit('btl_missing'), null, 'unknown record')
  })

  await check('usernames differ by more than capitals', async () => {
    await as('authenticated', ids.other, () =>
      rejects(db.query(`update public.profiles set username = 'sharer1' where id = $1`, [ids.other]), 'profiles_username_lower_key'),
    )
  })
}
