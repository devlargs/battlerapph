// Venue corrections (openspec change location-facts-correction).

export default async ({ as, check, equal, one, users }) => {
  await check('location correction: location feedback with the facts field is stored and listed with its venue', async () => {
    const author = (await one(`insert into auth.users (email) values ('locationfacts@example.com') returning id`)).id
    let location
    await as('authenticated', users.admin, async () => {
      location = await one(
        `insert into public.locations (name, address, is_complete) values ('Facts Covered Court', '12 Rizal St', true) returning id, slug`,
      )
    })
    const row = await one(
      `insert into public.feedbacks (page, page_id, content, field, ip_address, created_by)
       values ('location', $1, 'Address: It moved to 14 Rizal St', 'facts', '10.8.8.12', $2)
       returning page, field, status`,
      [location.id, author],
    )
    equal([row.page, row.field, row.status], ['location', 'facts', 'pending'], 'stored as pending location feedback')
    await as('authenticated', author, async () => {
      const page = (await one(`select public.web_my_feedback(null, 20, 0) as r`)).r
      equal(page.items[0].target, { name: 'Facts Covered Court', slug: location.slug ?? location.id }, 'location target')
    })
  })
}
