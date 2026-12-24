// Own feedback history and withdrawing (openspec change own-feedback-history).

export default async ({ db, as, check, rejects, equal, one, users }) => {
  const ids = {}
  const history = async (status = null, limit = 20, offset = 0) =>
    (await one(`select public.web_my_feedback($1, $2, $3) as r`, [status, limit, offset])).r
  const status = async (id) => (await one(`select status from public.feedbacks where id = $1`, [id])).status
  const add = async (author, page, pageId, content, field = null) =>
    (
      await one(
        `insert into public.feedbacks (page, page_id, content, field, ip_address, created_by) values ($1, $2, $3, $4, '10.7.7.7', $5) returning id`,
        [page, pageId, content, field, author],
      )
    ).id
  const withdraw = (id) => db.query(`select public.withdraw_feedback($1) as r`, [id])

  await check('own feedback: seed two authors and an emcee', async () => {
    ids.author = (await one(`insert into auth.users (email) values ('historian@example.com') returning id`)).id
    ids.other = (await one(`insert into auth.users (email) values ('bystander@example.com') returning id`)).id
    await as('authenticated', users.admin, async () => {
      ids.emcee = (await one(`insert into public.emcees (alias) values ('HistAlpha') returning id, slug`))
    })
    ids.first = await add(ids.author, 'emcee', ids.emcee.id, 'New bio', 'longDescription')
    ids.second = await add(ids.author, 'verse', 'btl_gone', JSON.stringify({ lineId: 1, lineUid: null, original: 'a', suggested: 'b' }))
    ids.third = await add(ids.author, 'emcee', ids.emcee.id, 'Other alias', 'alias')
    ids.foreign = await add(ids.other, 'emcee', ids.emcee.id, 'Not mine', 'alias')
  })

  await check('own feedback: a user sees only their own items, newest first, with targets', () =>
    as('authenticated', ids.author, async () => {
      const page = await history()
      equal(page.totalCount, 3, 'three of mine')
      const listed = page.items.map((item) => item.id)
      if (listed.includes(ids.foreign)) throw new Error('listed another user’s feedback')
      const emceeItem = page.items.find((item) => item.id === ids.first)
      equal(emceeItem.target, { name: 'HistAlpha', slug: ids.emcee.slug }, 'emcee target')
      equal(emceeItem.field, 'longDescription', 'field')
      equal(page.items.find((item) => item.id === ids.second).target, null, 'missing battle has no target')
    }),
  )

  await check('own feedback: paging and the status filter', () =>
    as('authenticated', ids.author, async () => {
      const first = await history(null, 2, 0)
      const rest = await history(null, 2, 2)
      equal([first.items.length, rest.items.length, first.totalCount], [2, 1, 3], 'pages')
      equal((await history('approved')).totalCount, 0, 'none approved')
      equal((await history('pending')).totalCount, 3, 'all pending')
    }),
  )

  await check('own feedback: anon cannot call it; a session-less caller gets nothing', async () => {
    await as('anon', null, () => rejects(history(), 'permission denied'))
    await as('authenticated', null, async () => equal((await history()).totalCount, 0, 'no uid, no rows'))
  })

  await check('own feedback: the author withdraws a pending item, which stays stored', async () => {
    await as('authenticated', ids.author, async () => {
      equal((await withdraw(ids.first)).rows[0].r.status, 'withdrawn', 'returns the new status')
      equal((await history('withdrawn')).items.map((item) => item.id), [ids.first], 'filter by withdrawn')
    })
    equal(await status(ids.first), 'withdrawn', 'row kept')
  })

  await check('own feedback: others, reviewed items and withdrawn items cannot be withdrawn', async () => {
    await as('authenticated', ids.author, async () => {
      await rejects(withdraw(ids.foreign), 'feedback_not_withdrawable')
      await rejects(withdraw(ids.first), 'feedback_not_withdrawable')
    })
    await as('authenticated', users.admin, () =>
      db.query(`update public.feedbacks set status = 'approved' where id = $1`, [ids.third]),
    )
    await as('authenticated', ids.author, () => rejects(withdraw(ids.third), 'feedback_not_withdrawable'))
    await as('anon', null, () => rejects(withdraw(ids.second), 'permission denied'))
    equal([await status(ids.foreign), await status(ids.third)], ['pending', 'approved'], 'unchanged')
  })

  await check('own feedback: withdrawn is final, even for admins', async () => {
    await as('authenticated', users.admin, async () => {
      await rejects(db.query(`update public.feedbacks set status = 'approved' where id = $1`, [ids.first]), 'feedback_withdrawn')
      await rejects(db.query(`update public.feedbacks set status = 'withdrawn' where id = $1`, [ids.third]), 'feedback_withdraw_not_pending')
    })
    equal(await status(ids.first), 'withdrawn', 'still withdrawn')
  })
}
