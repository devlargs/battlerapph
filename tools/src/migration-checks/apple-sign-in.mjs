// Apple sign-in: an account from Apple is recorded as APPLE, not DEFAULT, so
// it can be told apart from other providers (and found for revocation).

export default async ({ db, check, equal, one }) => {
  await check('apple sign-in: signed_in_via includes APPLE', async () => {
    const values = (
      await db.query(
        `select e.enumlabel from pg_enum e join pg_type t on t.oid = e.enumtypid
         where t.typname = 'signed_in_via' order by e.enumsortorder`,
      )
    ).rows.map((r) => r.enumlabel)
    equal(values.includes('APPLE'), true, 'APPLE in signed_in_via')
  })

  await check('apple sign-in: a new Apple account is stored as APPLE with role user', async () => {
    const { id } = await one(
      `insert into auth.users (email, raw_app_meta_data, raw_user_meta_data)
       values ('apple-relay@privaterelay.appleid.com', '{"provider":"apple"}', '{"full_name":"Ana Cruz"}')
       returning id`,
    )
    const profile = await one(
      `select signed_in_via::text as via, role::text as role, first_name, last_name
       from public.profiles where id = $1`,
      [id],
    )
    equal(profile.via, 'APPLE', 'signed_in_via')
    equal(profile.role, 'user', 'role')
    equal(profile.first_name, 'Ana', 'first name from Apple')
    equal(profile.last_name, 'Cruz', 'last name from Apple')
  })

  await check('apple sign-in: an Apple account without a name still gets a profile', async () => {
    const { id } = await one(
      `insert into auth.users (email, raw_app_meta_data, raw_user_meta_data)
       values ('hidden-name@privaterelay.appleid.com', '{"provider":"apple"}', '{}')
       returning id`,
    )
    const profile = await one(
      `select signed_in_via::text as via, username, first_name from public.profiles where id = $1`,
      [id],
    )
    equal(profile.via, 'APPLE', 'signed_in_via')
    equal(profile.first_name ?? '', '', 'first name stays blank')
    equal(typeof profile.username === 'string' && profile.username.length > 0, true, 'generated username')
  })
}
