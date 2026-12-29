// Battle page facts: web_battle_detail returns YouTube likes, when the counts
// were taken, and the venue's address, province and region (null fields when
// blank, and a null venue when the event has none).

const detail = async (db, handle) =>
  (await db.query(`select public.web_battle_detail($1) as r`, [handle])).rows[0].r

export default async ({ db, as, check, equal, one, users: { admin } }) => {
  const ids = {}

  await check('battle page details: seed battles with and without a venue', () =>
    as('authenticated', admin, async () => {
      ids.location = (await one(`insert into public.locations (name, address, province, region, is_complete) values ('Facts Venue', ' Quezon Ave ', 'Metro Manila', '  ', true) returning id`)).id
      ids.event = (await one(`insert into public.events (name, location_id, date, is_complete) values ('Facts Event', $1, now(), true) returning id`, [ids.location])).id
      ids.bare = (await one(`insert into public.events (name, date, is_complete) values ('Facts Bare Event', now(), true) returning id`)).id
      ids.alpha = (await one(`insert into public.emcees (alias) values ('FactsAlpha') returning id`)).id
      ids.bravo = (await one(`insert into public.emcees (alias) values ('FactsBravo') returning id`)).id
      const save = async (name, eventId, video) =>
        (await one(`select * from public.save_battle(null, $1, $2, $3)`, [
          JSON.stringify({ name, type: 'ONE_VS_ONE', promo: false, event_id: eventId, youtube_video_urls: [`https://www.youtube.com/watch?v=${video}`] }),
          [ids.alpha, ids.bravo],
          [ids.alpha],
        ])).id
      ids.battle = await save('FactsAlpha vs FactsBravo', ids.event, 'factsfacts1')
      ids.bareBattle = await save('FactsAlpha vs FactsBravo II', ids.bare, 'factsfacts2')
      await db.query(
        `update public.battles set youtube_views = 1234, youtube_likes = 56, youtube_stats_updated_at = '2026-12-12T00:00:00Z' where id = $1`,
        [ids.battle],
      )
    }),
  )

  await check('battle page details: likes, counts date and venue for anon', () =>
    as('anon', null, async () => {
      const battle = await detail(db, ids.battle)
      equal(battle.youtubeViews, 1234, 'views')
      equal(battle.youtubeLikes, 56, 'likes')
      equal(new Date(battle.youtubeStatsUpdatedAt).toISOString(), '2026-12-12T00:00:00.000Z', 'counts date')
      equal(
        battle.venue,
        { _id: ids.location, name: 'Facts Venue', slug: battle.venue.slug, address: 'Quezon Ave', province: 'Metro Manila', region: null },
        'venue',
      )
      equal(typeof battle.venue.slug, 'string', 'venue slug')
      equal(Array.isArray(battle.verseGroups), true, 'existing fields kept')
    }),
  )

  await check('battle page details: no venue when the event has none', () =>
    as('anon', null, async () => {
      const battle = await detail(db, ids.bareBattle)
      equal(battle.venue, null, 'venue')
      equal(battle.youtubeLikes, 0, 'likes default')
      equal(battle.youtubeStatsUpdatedAt, null, 'never counted')
    }),
  )
}
