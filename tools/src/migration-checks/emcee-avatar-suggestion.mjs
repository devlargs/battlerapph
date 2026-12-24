// Emcee avatar suggestions (openspec change emcee-suggest-avatar).

export default async ({ db, as, check, equal, one, rejects, users }) => {
  await check('avatar suggestion: the picture is private to its sender and admins', async () => {
    const sender = (await one(`insert into auth.users (email) values ('avatarsender@example.com') returning id`)).id
    const other = (await one(`insert into auth.users (email) values ('avatarother@example.com') returning id`)).id
    const path = 'emcee/0b9f6f0e-1c1d-4a55-9a55-0d2b7a1c9a10.webp'
    await db.query(`insert into storage.objects (bucket_id, name) values ('suggestions', $1)`, [path])
    const row = await one(
      `insert into public.feedbacks (page, page_id, content, field, ip_address, created_by)
       values ('emcee', 'emc_avatar', $1, 'image', '10.8.8.31', $2) returning field, status`,
      [path, sender],
    )
    equal([row.field, row.status], ['image', 'pending'], 'stored as a pending avatar suggestion')
    await one(
      `insert into public.feedbacks (page, page_id, content, field, ip_address, created_by)
       values ('emcee', 'emc_avatar', $1, 'alias', '10.8.8.32', $2) returning id`,
      [path, other],
    )

    const visible = async () =>
      (await db.query(`select name from storage.objects where bucket_id = 'suggestions'`)).rows.length
    equal(await as('authenticated', sender, visible), 1, 'the sender sees their picture')
    equal(await as('authenticated', other, visible), 0, 'naming the path in another field gives no access')
    equal(await as('anon', null, visible), 0, 'visitors see nothing')
    equal(await as('authenticated', users.admin, visible), 1, 'admins see it')
  })

  await check('avatar suggestion: clients cannot upload, only superadmins delete', async () => {
    const add = () => db.query(`insert into storage.objects (bucket_id, name) values ('suggestions', 'emcee/x.webp')`)
    await as('authenticated', users.fan, () => rejects(add(), 'row-level security'))
    await as('authenticated', users.admin, () => rejects(add(), 'row-level security'))
    const remove = async () =>
      (await db.query(`delete from storage.objects where bucket_id = 'suggestions' returning id`)).rows.length
    equal(await as('authenticated', users.admin, remove), 0, 'an admin deletes nothing')
    equal(await as('authenticated', users.superadmin, remove), 1, 'a superadmin deletes the file')
  })

  await check('avatar suggestion: the bucket is private and takes small pictures only', async () => {
    const bucket = await one(`select public, file_size_limit::int as size, allowed_mime_types as types from storage.buckets where id = 'suggestions'`)
    equal(bucket, { public: false, size: 2097152, types: ['image/webp', 'image/jpeg', 'image/png'] }, 'bucket')
  })
}
