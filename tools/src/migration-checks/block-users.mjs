// Blocking an account: who may do it to whom, what it ends at once, and what a
// blocked account can no longer do with a token it still holds.

const addUser = async (one, email) => (await one(`insert into auth.users (email) values ($1) returning id`, [email])).id

export default async ({ db, as, check, rejects, equal, one }) => {
  const boss = await addUser(one, 'block-boss@example.com')
  const staff = await addUser(one, 'block-staff@example.com')
  const abuser = await addUser(one, 'block-abuser@example.com')
  const bystander = await addUser(one, 'block-bystander@example.com')
  await db.query(`update public.profiles set role = 'superadmin' where id = $1`, [boss])
  await db.query(`update public.profiles set role = 'admin' where id = $1`, [staff])
  for (const id of [staff, abuser, abuser, bystander]) {
    await db.query(`insert into auth.sessions (user_id) values ($1)`, [id])
  }

  const setBlocked = (id, blocked) => db.query(`select public.set_user_blocked($1, $2)`, [id, blocked])
  const request = () => db.query(`select public.refuse_blocked_user()`)
  const state = (id) =>
    one(
      `select p.blocked_at is not null as blocked,
              coalesce(u.banned_until > now() + interval '50 years', false) as banned,
              (select count(*)::int from auth.sessions s where s.user_id = p.id) as sessions
       from public.profiles p join auth.users u on u.id = p.id where p.id = $1`,
      [id],
    )

  await check('block: users, visitors and self-blocking are refused', async () => {
    await as('authenticated', bystander, () => rejects(setBlocked(abuser, true), 'user_block_forbidden'))
    await as('anon', null, () => rejects(setBlocked(abuser, true), 'permission denied'))
    await as('authenticated', boss, () => rejects(setBlocked(boss, true), 'user_block_self'))
    await as('authenticated', staff, () => rejects(setBlocked(boss, true), 'user_block_forbidden'))
    await as('authenticated', boss, async () => {
      await rejects(setBlocked('00000000-0000-0000-0000-000000000000', true), 'user_block_not_found')
      await rejects(setBlocked(abuser, null), 'user_block_invalid')
    })
    equal(await state(abuser), { blocked: false, banned: false, sessions: 2 }, 'untouched account')
  })

  await check('block: an admin ends every session of a user, and only theirs', async () => {
    await as('authenticated', staff, () => setBlocked(abuser, true))
    equal(await state(abuser), { blocked: true, banned: true, sessions: 0 }, 'blocked account')
    equal(await state(bystander), { blocked: false, banned: false, sessions: 1 }, 'other account')
  })

  await check('block: the check runs before every request and refuses only the blocked', async () => {
    const { rolconfig } = await one(`select rolconfig from pg_roles where rolname = 'authenticator'`)
    equal(rolconfig, ['pgrst.db_pre_request=public.refuse_blocked_user'], 'authenticator settings')
    await as('authenticated', abuser, () => rejects(request(), 'account_blocked'))
    await as('authenticated', bystander, request)
    await as('anon', null, request)
    await as('service_role', null, request)
  })

  await check('block: nobody edits the blocked state directly', async () => {
    const edit = (id, value) => db.query(`update public.profiles set blocked_at = ${value} where id = $1`, [id])
    await as('authenticated', abuser, () => rejects(edit(abuser, 'null'), 'profile_locked'))
    await as('authenticated', boss, () => rejects(edit(bystander, 'now()'), 'profile_locked'))
  })

  await check('block: a blocked user cannot upload a picture', () =>
    as('authenticated', abuser, () =>
      rejects(
        db.query(`insert into storage.objects (bucket_id, name) values ('avatars', $1)`, [`${abuser}/1.webp`]),
        'row-level security',
      ),
    ),
  )

  await check('block: a blocked admin loses admin rights until unblocked', async () => {
    const rights = () => one(`select public.is_admin() as admin, public.current_user_role() as role`)
    await as('authenticated', boss, () => setBlocked(staff, true))
    await as('authenticated', staff, async () => {
      equal(await rights(), { admin: false, role: null }, 'rights while blocked')
      await rejects(setBlocked(abuser, false), 'user_block_forbidden')
    })
    await as('authenticated', boss, () => setBlocked(staff, false))
    await as('authenticated', staff, async () => equal(await rights(), { admin: true, role: 'admin' }, 'rights after'))
  })

  await check('block: blocking twice keeps the first date, unblocking lets the user back in', async () => {
    const date = async () => (await one(`select blocked_at::text as at from public.profiles where id = $1`, [abuser])).at
    const first = await date()
    await as('authenticated', staff, () => setBlocked(abuser, true))
    equal(await date(), first, 'blocked_at')
    await as('authenticated', staff, () => setBlocked(abuser, false))
    equal(await state(abuser), { blocked: false, banned: false, sessions: 0 }, 'unblocked account')
    await as('authenticated', abuser, request)
  })
}
