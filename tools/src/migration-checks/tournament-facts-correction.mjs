// Tournament corrections (openspec change tournament-facts-correction).

export default async ({ as, check, equal, one, users }) => {
  await check('tournament correction: tournament feedback with the facts field is stored and listed with its tournament', async () => {
    const author = (await one(`insert into auth.users (email) values ('tournamentfacts@example.com') returning id`)).id
    let tournament
    await as('authenticated', users.admin, async () => {
      const league = (await one(`insert into public.leagues (name) values ('Facts Cup League') returning id`)).id
      tournament = await one(
        `insert into public.tournaments (name, league_id, size) values ('Facts Cup 2026', $1, 8) returning id, slug`,
        [league],
      )
    })
    const row = await one(
      `insert into public.feedbacks (page, page_id, content, field, ip_address, created_by)
       values ('tournament', $1, 'Champion: Batas won the final', 'facts', '10.8.8.11', $2)
       returning page, field, status`,
      [tournament.id, author],
    )
    equal([row.page, row.field, row.status], ['tournament', 'facts', 'pending'], 'stored as pending tournament feedback')
    await as('authenticated', author, async () => {
      const page = (await one(`select public.web_my_feedback(null, 20, 0) as r`)).r
      equal(page.items[0].target, { name: 'Facts Cup 2026', slug: tournament.slug ?? tournament.id }, 'tournament target')
    })
  })
}
