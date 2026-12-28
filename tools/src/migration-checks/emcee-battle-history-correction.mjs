// Emcee battle history corrections (openspec change suggest-battle-history-correction).

export default async ({ as, check, equal, one, users }) => {
  await check('battle history correction: emcee feedback with the facts field is stored and listed with its emcee', async () => {
    const author = (await one(`insert into auth.users (email) values ('historyfacts@example.com') returning id`)).id
    let emcee
    await as('authenticated', users.admin, async () => {
      emcee = await one(`insert into public.emcees (alias) values ('History Facts Check') returning id, slug`)
    })
    const row = await one(
      `insert into public.feedbacks (page, page_id, content, field, ip_address, created_by)
       values ('emcee', $1, 'A missing battle: vs Sinio at Ahon 4', 'facts', '10.8.8.13', $2)
       returning page, field, status`,
      [emcee.id, author],
    )
    equal([row.page, row.field, row.status], ['emcee', 'facts', 'pending'], 'stored as pending emcee feedback')
    await as('authenticated', author, async () => {
      const page = (await one(`select public.web_my_feedback(null, 20, 0) as r`)).r
      equal(page.items[0].target, { name: 'History Facts Check', slug: emcee.slug ?? emcee.id }, 'emcee target')
    })
  })
}
