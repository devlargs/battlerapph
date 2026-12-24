// Battle lineup corrections (openspec change battle-matchup-correction).

export default async ({ check, equal, one }) => {
  await check('matchup correction: battle feedback can name the matchup field', async () => {
    const author = (await one(`insert into auth.users (email) values ('lineup@example.com') returning id`)).id
    const row = await one(
      `insert into public.feedbacks (page, page_id, content, field, ip_address, created_by)
       values ('battle', 'btl_lineup', 'Loonie was not in this battle', 'matchup', '10.8.8.8', $1)
       returning page, field, status`,
      [author],
    )
    equal([row.page, row.field, row.status], ['battle', 'matchup', 'pending'], 'stored as pending matchup feedback')
  })
}
