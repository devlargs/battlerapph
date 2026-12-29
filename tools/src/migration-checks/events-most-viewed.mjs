// Event list "Most viewed" (web_search_events with 'views_desc'): events ordered
// by the total views of their battles, every part of a split battle included,
// events without views last, newest first.

export default async ({ db, as, check, equal, one, users: { admin } }) => {
  const ids = {}
  let video = 0
  const search = async (sort, league = null, limit = 24, offset = 0) =>
    (await db.query(`select public.web_search_events('EvView', $1, $2, null, $3, $4) as r`, [sort, league, limit, offset])).rows[0].r
  const names = (result) => result.hits.map((hit) => hit.name)

  await check('events most viewed: seed events, a split upload and events without views', () =>
    as('authenticated', admin, async () => {
      const league = async (name) =>
        (await one(`insert into public.leagues (name) values ($1) returning id`, [name])).id
      ids.league = await league('EvView League')
      ids.other = await league('EvView Other League')
      const event = async (name, date, leagueId = ids.league) =>
        (await one(`insert into public.events (name, date, league_id, is_complete) values ($1, $2, $3, true) returning id`, [name, date, leagueId])).id
      ids.split = await event('EvView Split', '2012-01-10')
      ids.single = await event('EvView Single', '2014-01-10', ids.other)
      ids.uncounted = await event('EvView Uncounted', '2013-01-10')
      await event('EvView Empty', '2015-01-10')

      const emcees = []
      for (const alias of ['EvvOne', 'EvvTwo']) {
        emcees.push((await one(`insert into public.emcees (alias) values ($1) returning id`, [alias])).id)
      }
      const save = async (name, eventId, views, extra = {}) => {
        const { id } = await one(`select * from public.save_battle(null, $1, $2, $3)`, [
          JSON.stringify({
            name,
            type: 'ONE_VS_ONE',
            promo: false,
            event_id: eventId,
            youtube_video_urls: [`https://www.youtube.com/watch?v=evvsortvi${String(++video).padStart(2, '0')}`],
            ...extra,
          }),
          emcees,
          extra.part_of ? [] : [emcees[0]],
        ])
        await db.query(`update public.battles set youtube_views = $2 where id = $1`, [id, views])
        return id
      }
      const main = await save('EvView split pt. 1', ids.split, 60)
      await save('EvView split pt. 2', ids.split, 50, { part_of: main, part_number: 2 })
      await save('EvView split undercard', ids.split, 5)
      await save('EvView single', ids.single, 100)
      await save('EvView uncounted', ids.uncounted, 0)
    }),
  )

  await check('events most viewed: highest total first, no views last by date', () =>
    as('anon', null, async () => {
      const result = await search('views_desc')
      equal(names(result), ['EvView Split', 'EvView Single', 'EvView Empty', 'EvView Uncounted'], 'order')
      equal(result.totalHits, 4, 'total')
      equal(names(await search('views_desc', null, 1, 1)), ['EvView Single'], 'second page')
      equal(names(await search('views_desc', ids.league)), ['EvView Split', 'EvView Empty', 'EvView Uncounted'], 'one league')
    }),
  )

  await check('events most viewed: every sort carries the total the event page adds up', () =>
    as('anon', null, async () => {
      for (const sort of ['views_desc', 'date_desc', 'name_asc']) {
        const views = Object.fromEntries((await search(sort)).hits.map((hit) => [hit.name, hit.totalViews]))
        equal([views['EvView Split'], views['EvView Single'], views['EvView Uncounted'], views['EvView Empty']], [115, 100, 0, 0], sort)
      }
      const listed = (await db.query(`select public.web_event_battles($1) as r`, [ids.split])).rows[0].r
      equal(listed.reduce((sum, battle) => sum + battle.youtubeViews, 0), 115, 'event page total')
    }),
  )

  await check('events most viewed: the other sorts are unchanged', () =>
    as('anon', null, async () => {
      equal(names(await search('date_desc')), ['EvView Empty', 'EvView Single', 'EvView Uncounted', 'EvView Split'], 'newest')
      equal(names(await search('date_asc')), ['EvView Split', 'EvView Uncounted', 'EvView Single', 'EvView Empty'], 'oldest')
      equal(names(await search('name_asc')), ['EvView Empty', 'EvView Single', 'EvView Split', 'EvView Uncounted'], 'A to Z')
    }),
  )
}
