// The website's venue list: event counts and years per venue, and the card
// picture that must never outlive the picture it was made from.

export default async ({ db, as, check, equal, one, users: { admin } }) => {
  const list = async () => (await db.query(`select public.web_locations(1000, 0) as r`)).rows[0].r
  const ids = {}

  await check('venue list: seed venues with events', () =>
    as('authenticated', admin, async () => {
      const venue = async (name, dates) => {
        ids[name] = (await one(`insert into public.locations (name, province, image, card_image, google_embed_url, is_complete) values ($1, 'Cebu', 'https://cdn.example.com/a.webp', 'https://cdn.example.com/a-card.webp', 'https://maps.example.com', true) returning id`, [name])).id
        for (const [n, date] of dates.entries()) {
          await one(`insert into public.events (name, location_id, date, is_complete) values ($1, $2, $3, true) returning id`, [`${name} Night ${n}`, ids[name], date])
        }
      }
      await venue('List Long Hall', ['2014-12-31T17:00:00Z', '2024-05-01T00:00:00Z', null])
      await venue('List Empty Room', [])
    }),
  )

  await check('venue list: counts every event, years in Philippine time', () =>
    as('anon', null, async () => {
      const { locations } = await list()
      const find = (name) => locations.find((l) => l.name === name)
      const years = (l) => [l.eventCount, l.firstEventYear, l.lastEventYear]
      equal(years(find('List Long Hall')), [3, 2015, 2024], 'New Year event counts in 2015')
      equal(years(find('List Empty Room')), [0, null, null], 'no events')
      equal(find('List Long Hall').cardImage, 'https://cdn.example.com/a-card.webp', 'card picture')
      equal('googleEmbedUrl' in find('List Long Hall'), false, 'no map address in the list')
      const held = Number((await one(`select count(*) as n from public.events where location_id is not null`)).n)
      equal(locations.reduce((sum, l) => sum + l.eventCount, 0), held, 'every event with a venue once')
    }),
  )

  await check('venue list: a replaced picture drops the old card copy', () =>
    as('authenticated', admin, async () => {
      const save = (set) => one(`update public.locations set ${set} where id = $1 returning card_image`, [ids['List Long Hall']])
      equal((await save(`address = 'Cebu City'`)).card_image, 'https://cdn.example.com/a-card.webp', 'kept when the picture is unchanged')
      equal((await save(`image = 'https://cdn.example.com/b.webp', card_image = 'https://cdn.example.com/b-card.webp'`)).card_image, 'https://cdn.example.com/b-card.webp', 'new copy kept')
      equal((await save(`image = 'https://cdn.example.com/c.webp'`)).card_image, null, 'old copy cleared')
    }),
  )
}
