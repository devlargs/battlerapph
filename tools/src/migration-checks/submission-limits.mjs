// Issue #16: the submit edge function asks submission_limit() before it pays
// for a reCAPTCHA check, and the insert trigger enforces the same limits.

const limit = async (one, kind, ip, user, picture = false) =>
  (await one(`select public.submission_limit($1, $2, $3, $4) as r`, [kind, ip, user, picture])).r

const addContact = (db, ip, createdAt = 'now()') =>
  db.query(
    `insert into public.contacts (first_name, last_name, email, concern, ip_address, created_at)
     values ('Juan', 'Cruz', 'juan@example.com', 'Hello', $1, ${createdAt})`,
    [ip],
  )

const addFeedback = (db, user, ip, createdAt = 'now()') =>
  db.query(
    `insert into public.feedbacks (page, page_id, content, ip_address, created_by, created_at)
     values ('battle', 'btl_x', 'Typo in round 2', $1, $2, ${createdAt})`,
    [ip, user],
  )

const addPicture = (db, user, ip, content = 'emcee/00000000-0000-4000-8000-000000000000.webp') =>
  db.query(
    `insert into public.feedbacks (page, page_id, field, content, ip_address, created_by)
     values ('emcee', 'emc_x', 'image', $1, $2, $3)`,
    [content, ip, user],
  )

export default async ({ db, as, check, rejects, equal, one, users }) => {
  await check('submission limits: indexes for the per-IP counts exist', async () => {
    const defs = (
      await db.query(`select indexdef from pg_indexes where schemaname = 'public' and tablename in ('contacts', 'feedbacks')`)
    ).rows.map((row) => row.indexdef)
    for (const table of ['contacts', 'feedbacks']) {
      const found = defs.some((def) => def.includes(`ON public.${table} `) && /\(ip_address, created_at( DESC)?\)/.test(def))
      if (!found) throw new Error(`no (ip_address, created_at) index on ${table}`)
    }
  })

  await check('submission limits: clients cannot call submission_limit', async () => {
    for (const [role, user] of [['anon', null], ['authenticated', users.fan]]) {
      await as(role, user, () => rejects(db.query(`select public.submission_limit('contact', '1.1.1.1', null)`), 'permission denied'))
    }
    await as('service_role', null, async () => equal(await limit(one, 'contact', '1.1.1.1', null), null, 'service role allowed'))
  })

  await check('submission limits: five contact messages an hour per IP', async () => {
    await addContact(db, '10.0.0.1', `now() - interval '2 hours'`)
    for (let i = 0; i < 4; i++) await addContact(db, '10.0.0.1')
    equal(await limit(one, 'contact', '10.0.0.1', null), null, 'four in the hour')
    await addContact(db, '10.0.0.1')
    equal(await limit(one, 'contact', '10.0.0.1', null), 'contact_ip_limit', 'five in the hour')
    equal(await limit(one, 'contact', '10.0.0.2', null), null, 'other IP')
    equal(await limit(one, 'contact', '', null), null, 'unknown IP is not limited')
    await rejects(addContact(db, '10.0.0.1'), 'contact_ip_limit')
  })

  await check('submission limits: the trigger raises SQLSTATE 54000', async () => {
    try {
      await addContact(db, '10.0.0.1')
    } catch (error) {
      equal(error.code, '54000', 'sqlstate')
      return
    }
    throw new Error('expected contact_ip_limit')
  })

  await check('submission limits: a hundred feedback items an hour per user', async () => {
    const writer = (await one(`insert into auth.users (email) values ('limit-writer@example.com') returning id`)).id
    const other = (await one(`insert into auth.users (email) values ('limit-other@example.com') returning id`)).id
    await addFeedback(db, writer, '10.1.0.1', `now() - interval '61 minutes'`)
    for (let i = 0; i < 99; i++) await addFeedback(db, writer, `10.1.0.${i + 2}`)
    equal(await limit(one, 'feedback', '10.1.1.1', writer), null, 'ninety-nine in the hour')
    await addFeedback(db, writer, '10.1.0.200')
    equal(await limit(one, 'feedback', '10.1.1.1', writer), 'feedback_user_limit', 'a hundred in the hour')
    equal(await limit(one, 'feedback', '10.1.1.1', other), null, 'another user')
    await rejects(addFeedback(db, writer, '10.1.1.1'), 'feedback_user_limit')
  })

  await check('submission limits: five hundred feedback items an hour per IP', async () => {
    const people = []
    for (let i = 0; i < 6; i++) {
      people.push((await one(`insert into auth.users (email) values ($1) returning id`, [`limit${i}@example.com`])).id)
    }
    for (let i = 0; i < 500; i++) await addFeedback(db, people[i % 6], '10.2.0.1')
    const fresh = (await one(`insert into auth.users (email) values ('limit-fresh@example.com') returning id`)).id
    equal(await limit(one, 'feedback', '10.2.0.1', fresh), 'feedback_ip_limit', 'shared IP')
    equal(await limit(one, 'feedback', '', fresh), null, 'unknown IP skips the IP limit')
    await rejects(addFeedback(db, fresh, '10.2.0.1'), 'feedback_ip_limit')
    await addFeedback(db, fresh, '10.2.0.2')
  })

  await check('submission limits: uploaded pictures have their own lower limits', async () => {
    const people = []
    for (let i = 0; i < 4; i++) {
      people.push((await one(`insert into auth.users (email) values ($1) returning id`, [`picture${i}@example.com`])).id)
    }
    const [first, second, third, fresh] = people
    await addPicture(db, first, '10.3.0.1', 'https://example.com/avatar.jpg')
    for (let i = 0; i < 9; i++) await addPicture(db, first, '10.3.0.1')
    equal(await limit(one, 'feedback', '10.3.0.1', first, true), null, 'nine uploads and a link')
    await addPicture(db, first, '10.3.0.1')
    equal(await limit(one, 'feedback', '10.3.0.1', first, true), 'feedback_picture_user_limit', 'ten uploads')
    await rejects(addPicture(db, first, '10.3.0.9'), 'feedback_picture_user_limit')
    await addFeedback(db, first, '10.3.0.1')
    await addPicture(db, first, '10.3.0.1', 'https://example.com/other.jpg')
    for (const user of [second, third]) for (let i = 0; i < 10; i++) await addPicture(db, user, '10.3.0.1')
    equal(await limit(one, 'feedback', '10.3.0.1', fresh, true), 'feedback_picture_ip_limit', 'thirty uploads from one IP')
    await rejects(addPicture(db, fresh, '10.3.0.1'), 'feedback_picture_ip_limit')
    await addFeedback(db, fresh, '10.3.0.1')
  })

  await check('submission limits: an unknown kind is refused', () =>
    rejects(one(`select public.submission_limit('spam', '1.1.1.1', null)`), 'submission_kind_invalid'),
  )
}
