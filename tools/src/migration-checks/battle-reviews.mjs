// Battle reviews (openspec change battle-reviews).

export default async ({ db, as, check, rejects, equal, one, users }) => {
  const ids = {}
  const list = async (battle, limit = 20, offset = 0) =>
    (await one(`select public.web_battle_reviews($1, $2, $3) as r`, [battle, limit, offset])).r
  const mine = async (battle) => (await one(`select public.web_my_battle_review($1) as r`, [battle])).r
  const post = (battle, rating, body) =>
    one(`insert into public.battle_reviews (battle_id, rating, body) values ($1, $2, $3) returning id, created_by`, [battle, rating, body])
  const stored = async (id) => one(`select rating, body from public.battle_reviews where id = $1`, [id])
  const count = async (where, params) =>
    (await one(`select count(*)::int as n from public.battle_reviews where ${where}`, params)).n

  await check('battle reviews: seed battles and reviewers', async () => {
    ids.writer = (await one(`insert into auth.users (email) values ('reviewer@example.com') returning id`)).id
    ids.other = (await one(`insert into auth.users (email) values ('second-reviewer@example.com') returning id`)).id
    ids.leaver = (await one(`insert into auth.users (email) values ('leaving-reviewer@example.com') returning id`)).id
    ids.username = (await one(`select username from public.profiles where id = $1`, [ids.writer])).username
    ids.battles = (
      await db.query(
        `insert into public.battles (name, type) select 'Review Battle ' || chr(64 + n), 'ONE_VS_ONE' from generate_series(1, 12) n returning id`,
      )
    ).rows.map((row) => row.id)
    ids.battle = ids.battles[0]
  })

  await check('battle reviews: a signed-in user posts as themselves', () =>
    as('authenticated', ids.writer, async () => {
      const review = await post(ids.battle, 5, 'Round two decided it')
      ids.review = review.id
      equal(review.created_by, ids.writer, 'author is the caller')
      if (!review.id.startsWith('rev_')) throw new Error(`unexpected id ${review.id}`)
      await rejects(
        db.query(`insert into public.battle_reviews (battle_id, rating, body, created_by) values ($1, 4, 'Spoof', $2)`, [ids.battles[1], ids.other]),
        'permission denied',
      )
    }),
  )

  await check('battle reviews: a second review, a bad rating and bad text are refused', () =>
    as('authenticated', ids.writer, async () => {
      await rejects(post(ids.battle, 4, 'Again'), 'duplicate key')
      await rejects(post(ids.battles[1], 6, 'Too high'), 'battle_reviews_rating_check')
      await rejects(post(ids.battles[1], 0, 'Too low'), 'battle_reviews_rating_check')
      await rejects(post(ids.battles[1], 3, '   '), 'battle_reviews_body_check')
      await rejects(post(ids.battles[1], 3, 'x'.repeat(2001)), 'battle_reviews_body_check')
      await rejects(post('btl_missing', 3, 'No such battle'), 'foreign key')
    }),
  )

  await check('battle reviews: a caller without a session cannot post or read the table', async () => {
    await as('anon', null, async () => {
      await rejects(post(ids.battles[1], 3, 'Anonymous'), 'permission denied')
      await rejects(db.query(`select id from public.battle_reviews`), 'permission denied')
      await rejects(mine(ids.battle), 'permission denied')
    })
  })

  await check('battle reviews: the author edits rating and text only', () =>
    as('authenticated', ids.writer, async () => {
      await db.query(`update public.battle_reviews set rating = 4, body = 'Round three decided it' where id = $1`, [ids.review])
      equal(await stored(ids.review), { rating: 4, body: 'Round three decided it' }, 'edited')
      await rejects(
        db.query(`update public.battle_reviews set battle_id = $2 where id = $1`, [ids.review, ids.battles[1]]),
        'permission denied',
      )
      const dates = await one(`select updated_at >= created_at as ok from public.battle_reviews where id = $1`, [ids.review])
      equal(dates.ok, true, 'updated_at follows')
    }),
  )

  await check('battle reviews: nobody else can edit a review, not even an admin', async () => {
    await as('authenticated', ids.other, async () => {
      const result = await db.query(`update public.battle_reviews set body = 'Hijacked' where id = $1 returning id`, [ids.review])
      equal(result.rows.length, 0, 'no row changed')
      equal((await db.query(`delete from public.battle_reviews where id = $1 returning id`, [ids.review])).rows.length, 0, 'no row deleted')
    })
    await as('authenticated', users.admin, async () => {
      const result = await db.query(`update public.battle_reviews set body = 'Moderated' where id = $1 returning id`, [ids.review])
      equal(result.rows.length, 0, 'admins do not rewrite reviews')
    })
    equal((await stored(ids.review)).body, 'Round three decided it', 'unchanged')
  })

  await check('battle reviews: the public list has usernames, the total and the average', async () => {
    await as('authenticated', ids.other, () => post(ids.battle, 5, 'Classic'))
    await as('authenticated', ids.leaver, () => post(ids.battle, 4, 'Close one'))
    await db.query(`update public.battle_reviews set created_at = now() - interval '2 minutes' where id = $1`, [ids.review])
    await db.query(`update public.battle_reviews set created_at = now() - interval '1 minute' where battle_id = $1 and created_by = $2`, [ids.battle, ids.other])
    await as('anon', null, async () => {
      const page = await list(ids.battle)
      equal([page.total, page.average], [3, 4.3], 'total and average')
      equal(page.items.map((item) => item.body), ['Close one', 'Classic', 'Round three decided it'], 'newest first')
      const oldest = page.items[2]
      equal(oldest.author, { id: ids.writer, username: ids.username }, 'author')
      equal(Object.keys(oldest).sort(), ['author', 'body', 'createdAt', 'id', 'rating', 'updatedAt'], 'fields')
      equal((await list(ids.battle, 2, 0)).items.length, 2, 'first page')
      equal((await list(ids.battle, 2, 2)).items.map((item) => item.id), [ids.review], 'second page')
      equal((await list(ids.battle, 500, 0)).items.length, 3, 'limit is clamped')
      equal(await list(ids.battles[11]), { items: [], total: 0, average: null }, 'no reviews')
    })
  })

  await check('battle reviews: a user reads their own review of a battle', async () => {
    await as('authenticated', ids.writer, async () => {
      equal((await mine(ids.battle)).id, ids.review, 'mine')
      equal(await mine(ids.battles[11]), null, 'none yet')
    })
  })

  await check('battle reviews: the eleventh review in an hour is refused', async () => {
    await as('authenticated', ids.writer, async () => {
      for (const battle of ids.battles.slice(1, 10)) await post(battle, 3, 'Solid')
      await rejects(post(ids.battles[10], 3, 'One too many'), 'review_rate_limited')
    })
    await db.query(`update public.battle_reviews set created_at = now() - interval '2 hours' where created_by = $1`, [ids.writer])
    await as('authenticated', ids.writer, () => post(ids.battles[10], 3, 'An hour later'))
  })

  await check('battle reviews: the author and admins delete, deleting an account or battle cascades', async () => {
    await as('authenticated', ids.writer, () => db.query(`delete from public.battle_reviews where id = $1`, [ids.review]))
    equal(await count(`id = $1`, [ids.review]), 0, 'author deleted own')
    await as('authenticated', users.admin, () =>
      db.query(`delete from public.battle_reviews where battle_id = $1 and created_by = $2`, [ids.battle, ids.other]),
    )
    equal(await count(`battle_id = $1 and created_by = $2`, [ids.battle, ids.other]), 0, 'admin deleted another')
    await db.query(`delete from auth.users where id = $1`, [ids.leaver])
    equal(await count(`created_by = $1`, [ids.leaver]), 0, 'account cascade')
    await db.query(`delete from public.battles where id = $1`, [ids.battles[10]])
    equal(await count(`battle_id = $1`, [ids.battles[10]]), 0, 'battle cascade')
  })
}
