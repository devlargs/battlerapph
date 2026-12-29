// Self-service account settings: each user keeps files only in their own
// avatars folder, at most 5, and a changed username follows the rule.

const addUser = async (one, email) => (await one(`insert into auth.users (email) values ($1) returning id`, [email])).id

export default async ({ db, as, check, rejects, equal, one }) => {
  const owner = await addUser(one, 'avatar-owner@example.com')
  const other = await addUser(one, 'avatar-other@example.com')
  const add = (name) => db.query(`insert into storage.objects (bucket_id, name) values ('avatars', $1)`, [name])

  await check('avatars: the bucket is public and takes small pictures only', async () => {
    equal(
      await one(`select public, file_size_limit::int as size, allowed_mime_types as types from storage.buckets where id = 'avatars'`),
      { public: true, size: 1048576, types: ['image/webp', 'image/jpeg', 'image/png'] },
      'avatars bucket',
    )
  })

  await check('avatars: users write only their own folder', async () => {
    await as('authenticated', owner, async () => {
      await add(`${owner}/1.webp`)
      await rejects(add(`${other}/1.webp`), 'row-level security')
      await rejects(add('loose.webp'), 'row-level security')
      await rejects(add(`${owner}/nested/1.webp`), 'row-level security')
    })
    await as('anon', null, () => rejects(add(`${owner}/2.webp`), 'row-level security'))
  })

  await check('avatars: users see and delete only their own files', async () => {
    const mine = `select count(*)::int as n from storage.objects where bucket_id = 'avatars'`
    await as('authenticated', other, async () => {
      equal((await one(mine)).n, 0, 'files another user sees')
      await db.query(`delete from storage.objects where bucket_id = 'avatars'`)
    })
    await as('authenticated', owner, async () => equal((await one(mine)).n, 1, 'files the owner still has'))
  })

  await check('avatars: a sixth file is refused until one is deleted', async () => {
    await as('authenticated', owner, async () => {
      for (const n of [2, 3, 4, 5]) await add(`${owner}/${n}.webp`)
      await rejects(add(`${owner}/6.webp`), 'row-level security')
      await db.query(`delete from storage.objects where bucket_id = 'avatars' and name = $1`, [`${owner}/1.webp`])
      await add(`${owner}/6.webp`)
    })
  })

  await check('username rule: an owner may only change to a valid username', async () => {
    const rename = (username) => db.query(`update public.profiles set username = $1 where id = $2`, [username, owner])
    await as('authenticated', owner, async () => {
      for (const bad of ['fan 123', 'ab', '.fan', 'a'.repeat(31), 'fan/123', '', 'fan123\n']) {
        await rejects(rename(bad), 'profile_username_invalid')
      }
      await rename('Fan.One_2-3')
    })
    equal((await one(`select username from public.profiles where id = $1`, [owner])).username, 'Fan.One_2-3', 'username')
  })

  await check('username rule: an older username does not block other changes', async () => {
    await db.query(`update public.profiles set username = 'old name' where id = $1`, [other])
    await as('authenticated', other, () => db.query(`update public.profiles set hide_results = true where id = $1`, [other]))
    equal(
      await one(`select username, hide_results from public.profiles where id = $1`, [other]),
      { username: 'old name', hide_results: true },
      'profile',
    )
  })
}
