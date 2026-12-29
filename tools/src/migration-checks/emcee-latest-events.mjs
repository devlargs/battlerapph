// The emcee page's structured data: the latest events an emcee battled at,
// only those with a date and a venue, each once and with the venue's address.

export default async ({ db, as, check, equal, one, users: { admin } }) => {
  const latest = async (emcee, limit = 5) =>
    (await db.query(`select public.web_emcee_latest_events($1, $2) as r`, [emcee, limit])).rows[0].r
  let emcee
  let bystander

  await check('emcee latest events: seed events with and without a venue', () =>
    as('authenticated', admin, async () => {
      const league = (await one(`insert into public.leagues (name) values ('Latest League') returning id`)).id
      const venue = (await one(`insert into public.locations (name, address, province, is_complete) values ('Latest Hall', ' 1 Rizal St ', 'Laguna', true) returning id`)).id
      emcee = (await one(`insert into public.emcees (alias) values ('LatestEmcee') returning id`)).id
      bystander = (await one(`insert into public.emcees (alias) values ('LatestBystander') returning id`)).id
      const battleAt = async (name, date, location, battles = 1) => {
        const event = (await one(`insert into public.events (name, league_id, location_id, date, is_complete) values ($1, $2, $3, $4, true) returning id`, [name, league, location, date])).id
        for (let n = 1; n <= battles; n += 1) {
          const battle = (await one(`insert into public.battles (name, type, promo, event_id) values ($1, 'ONE_VS_ONE', false, $2) returning id`, [`${name} ${n}`, event])).id
          await db.query(`insert into public.battle_emcees (battle_id, emcee_id, position) values ($1, $2, 0)`, [battle, emcee])
        }
      }
      await battleAt('Latest One', '2020-01-01T00:00:00Z', venue)
      await battleAt('Latest Two', '2021-01-01T00:00:00Z', venue, 2)
      await battleAt('Latest Three', '2022-01-01T00:00:00Z', venue)
      await battleAt('Latest No Venue', '2023-01-01T00:00:00Z', null)
    }),
  )

  await check('emcee latest events: newest first, each once, without events that have no venue', () =>
    as('anon', null, async () => {
      const events = await latest(emcee)
      equal(events.map((event) => event.name), ['Latest Three', 'Latest Two', 'Latest One'], 'order')
      equal([events[0].league.name, events[0].venue.name, events[0].venue.address, events[0].venue.province, events[0].venue.region], ['Latest League', 'Latest Hall', '1 Rizal St', 'Laguna', null], 'league and address')
      equal((await latest(emcee, 2)).length, 2, 'limit')
      equal(await latest(bystander), [], 'no battles')
    }),
  )
}
