// Battle facts corrections (openspec change battle-facts-correction).

export default async ({ check, equal, one }) => {
  await check('facts correction: battle feedback can name the facts field', async () => {
    const author = (await one(`insert into auth.users (email) values ('facts@example.com') returning id`)).id
    const row = await one(
      `insert into public.feedbacks (page, page_id, content, field, ip_address, created_by)
       values ('battle', 'btl_facts', 'Date: It was Jul 07, 2012', 'facts', '10.8.8.9', $1)
       returning page, field, status`,
      [author],
    )
    equal([row.page, row.field, row.status], ['battle', 'facts', 'pending'], 'stored as pending facts feedback')
  })
}
