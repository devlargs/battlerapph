// Self-service account deletion: deleting a profile (and so its auth user)
// keeps the feedback it sent, minus the author and the recorded IP address.

const addUser = async (one, email) => (await one(`insert into auth.users (email) values ($1) returning id`, [email])).id

export default async ({ db, as, check, equal, one }) => {
  await check('account deletion: annotations cascade from their author', async () => {
    const rows = (
      await db.query(
        `select c.confdeltype from pg_constraint c
         join pg_class t on t.oid = c.conrelid
         join pg_attribute a on a.attrelid = c.conrelid and a.attnum = any(c.conkey)
         where t.relname = 'line_annotations' and c.contype = 'f'
           and c.confrelid = 'public.profiles'::regclass and a.attname = 'created_by'`,
      )
    ).rows
    equal(rows.map((r) => r.confdeltype), ['c'], 'line_annotations.created_by on delete')
  })

  await check('account deletion: an update cannot re-point an author', async () => {
    const author = await addUser(one, 'author@example.com')
    const other = await addUser(one, 'other@example.com')
    const row = await one(
      `insert into public.feedbacks (page, page_id, content, ip_address, created_by)
       values ('battle', 'btl_stamp', 'Stamp check', '198.51.100.1', $1) returning id`,
      [author],
    )
    await db.query(`update public.feedbacks set created_by = $1 where id = $2`, [other, row.id])
    equal((await one(`select created_by from public.feedbacks where id = $1`, [row.id])).created_by, author, 'author kept')
  })

  await check('account deletion: feedback keeps its text and loses author and IP', async () => {
    const leaver = await addUser(one, 'leaver@example.com')
    const stayer = await addUser(one, 'stayer@example.com')
    // The service role has no auth.uid(), so stamp_audit keeps the author given here.
    await as('service_role', null, async () => {
      await db.query(
        `insert into public.feedbacks (page, page_id, content, ip_address, created_by)
         values ('battle', 'btl_deletion', 'Typo in round 3', '203.0.113.7', $1),
                ('battle', 'btl_deletion', 'Typo in round 4', '203.0.113.8', $2)`,
        [leaver, stayer],
      )
    })

    await db.query(`delete from auth.users where id = $1`, [leaver])

    const mine = (
      await db.query(`select created_by, ip_address from public.feedbacks where content = 'Typo in round 3'`)
    ).rows
    equal(mine, [{ created_by: null, ip_address: '' }], 'leaver feedback')
    const others = (
      await db.query(`select created_by, ip_address from public.feedbacks where content = 'Typo in round 4'`)
    ).rows
    equal(others, [{ created_by: stayer, ip_address: '203.0.113.8' }], 'other feedback untouched')
    equal(
      (await db.query(`select count(*)::int as n from public.feedbacks where ip_address = '203.0.113.7'`)).rows[0].n,
      0,
      'leaver IP gone everywhere',
    )
  })
}
