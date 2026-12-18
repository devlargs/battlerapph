// Spoiler mode: profiles.hide_results defaults off, only the owner can change
// it, and changing it does not open a way around the role guard.

export default async ({ db, as, check, rejects, equal, one, users: { fan, admin } }) => {
  await check('spoiler mode: hide_results defaults off', async () => {
    const { hide_results } = await one(`select hide_results from public.profiles where id = $1`, [fan])
    equal(hide_results, false, 'default')
  })

  await check('spoiler mode: the owner can turn it on', async () => {
    await as('authenticated', fan, () =>
      db.query(`update public.profiles set hide_results = true where id = $1`, [fan]),
    )
    equal((await one(`select hide_results from public.profiles where id = $1`, [fan])).hide_results, true, 'owner update')
  })

  await check('spoiler mode: another user cannot change it', async () => {
    await as('authenticated', admin, () =>
      db.query(`update public.profiles set hide_results = false where id = $1`, [fan]),
    )
    equal((await one(`select hide_results from public.profiles where id = $1`, [fan])).hide_results, true, 'unchanged')
  })

  await check('spoiler mode: the role guard still blocks a role change in the same update', async () => {
    await as('authenticated', fan, () =>
      rejects(
        db.query(`update public.profiles set hide_results = false, role = 'admin' where id = $1`, [fan]),
        'profile_role_locked',
      ),
    )
    const row = await one(`select hide_results, role::text as role from public.profiles where id = $1`, [fan])
    equal(row, { hide_results: true, role: 'user' }, 'nothing changed')
  })
}
