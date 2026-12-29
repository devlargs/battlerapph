// Event corrections (openspec change event-facts-correction).

export default async ({ as, check, equal, one, users }) => {
  await check('event correction: event feedback with the facts field is stored and listed with its event', async () => {
    const author = (await one(`insert into auth.users (email) values ('eventfacts@example.com') returning id`)).id
    let event
    await as('authenticated', users.admin, async () => {
      event = await one(`insert into public.events (name, date, is_complete) values ('Ahon Facts Check', now(), true) returning id, slug`)
    })
    const row = await one(
      `insert into public.feedbacks (page, page_id, content, field, ip_address, created_by)
       values ('event', $1, 'Venue: It was at Tondo Covered Court', 'facts', '10.8.8.10', $2)
       returning page, field, status`,
      [event.id, author],
    )
    equal([row.page, row.field, row.status], ['event', 'facts', 'pending'], 'stored as pending event feedback')
    await as('authenticated', author, async () => {
      const page = (await one(`select public.web_my_feedback(null, 20, 0) as r`)).r
      equal(page.items[0].target, { name: 'Ahon Facts Check', slug: event.slug ?? event.id }, 'event target')
    })
  })
}
