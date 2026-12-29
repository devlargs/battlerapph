// Battle page search and sharing (issue #40): the large-thumbnail flag, each
// emcee's other battles, and the sitemap's transcript rule.

export default async ({ db, as, check, equal, one, users: { admin } }) => {
  const rpc = async (fn, args) => {
    const placeholders = args.map((_, index) => `$${index + 1}`).join(', ')
    return (await db.query(`select public.${fn}(${placeholders}) as r`, args)).rows[0].r
  }
  const emcees = []
  const battles = []

  await check('battle page: seed two emcees with other battles', () =>
    as('authenticated', admin, async () => {
      const league = (await one(`insert into public.leagues (name) values ('Seo League') returning id`)).id
      const event = (await one(`insert into public.events (name, league_id, date, is_complete) values ('Seo Night', $1, '2024-05-01T00:00:00Z', true) returning id`, [league])).id
      for (const alias of ['SeoOne', 'SeoTwo', 'SeoThree']) {
        emcees.push((await one(`insert into public.emcees (alias) values ($1) returning id`, [alias])).id)
      }
      const add = async (name, corners, views, part) => {
        const id = (await one(
          `insert into public.battles (name, type, promo, event_id, youtube_views, youtube_video_urls) values ($1, 'ONE_VS_ONE', false, $2, $3, array[$4]) returning id`,
          [name, event, views, `https://www.youtube.com/watch?v=seoseoseo${10 + battles.length}`],
        )).id
        for (const [position, corner] of corners.entries()) {
          await db.query(`insert into public.battle_emcees (battle_id, emcee_id, position) values ($1, $2, $3)`, [id, emcees[corner], position])
        }
        if (part) await db.query(`update public.battles set part_of = $2, part_number = 2 where id = $1`, [id, part])
        battles.push(id)
        return id
      }
      const main = await add('Seo Main', [1, 0], 10)
      await add('Seo Main part 2', [1, 0], 30, main)
      await add('Seo Low', [0, 2], 100)
      const split = await add('Seo Split', [0, 2], 50)
      await add('Seo Split part 2', [0, 2], 500, split)
    }),
  )

  await check('battle page: other battles per emcee, most viewed first, without this battle or its parts', () =>
    as('anon', null, async () => {
      const [main, part] = battles
      const lists = await rpc('web_battle_emcee_battles', [main, 6])
      equal(lists.map((entry) => entry.emceeId), [emcees[1], emcees[0]], 'battle order')
      equal(lists[0].battles, [], 'no other battle')
      equal(lists[1].battles.map((b) => [b.name, b.youtubeViews, b.eventName]), [['Seo Split', 550, 'Seo Night'], ['Seo Low', 100, 'Seo Night']], 'parts summed and not listed')
      equal((await rpc('web_battle_emcee_battles', [part, 6]))[1].battles.length, 2, 'a part leaves out its main battle')
      equal((await rpc('web_battle_emcee_battles', [main, 1]))[1].battles.length, 1, 'limit')
      equal(await rpc('web_battle_emcee_battles', ['no-such-battle', 6]), [], 'unknown battle')
    }),
  )

  await check('battle page: large thumbnail is reported and cleared with the first video', async () => {
    const flag = async () => (await as('anon', null, () => rpc('web_battle_detail', [battles[0]]))).youtubeHdThumbnail
    equal(await flag(), false, 'never checked')
    await db.query(`update public.battles set youtube_hd_thumbnail = true where id = $1`, [battles[0]])
    equal(await flag(), true, 'recorded')
    await db.query(`update public.battles set youtube_video_urls = array['https://www.youtube.com/watch?v=seoseoseo99'] where id = $1`, [battles[0]])
    equal((await one(`select youtube_hd_thumbnail as f from public.battles where id = $1`, [battles[0]])).f, null, 'cleared')
  })

  await check('sitemap: a battle is listed once it has a transcript', async () => {
    const listed = async () => {
      const { items } = await as('anon', null, () => rpc('web_sitemap_page', ['battles', 1000, 0]))
      return items.some((item) => item.handle === 'seo-low')
    }
    equal(await listed(), false, 'no transcript')
    await db.query(`update public.battles set verse = '<p>Kanta</p>' where id = $1`, [battles[2]])
    equal(await listed(), true, 'plain transcript')
    await db.query(`update public.battles set verse = null, verses = '[{"id":1,"uid":"wln_seo","timestamp":1,"speaker":"SeoOne","text":"Bara"}]' where id = $1`, [battles[2]])
    equal(await listed(), true, 'transcript lines')
  })

  await check('sitemap: a battle carries its video, other kinds and battles without one do not', async () => {
    const rows = (kind) => as('anon', null, async () => (await rpc('web_sitemap_page', [kind, 1000, 0])).items)
    await db.query(`update public.battles set youtube_published_at = '2024-05-20T10:00:00Z', youtube_duration_seconds = 725, youtube_hd_thumbnail = true where id = $1`, [battles[2]])
    const { video } = (await rows('battles')).find((item) => item.handle === 'seo-low')
    equal([video.youtubeId, video.name, video.hdThumbnail, video.durationSeconds, video.eventName], ['seoseoseo12', 'Seo Low', true, 725, 'Seo Night'], 'video')
    equal(new Date(video.publishedAt).toISOString(), '2024-05-20T10:00:00.000Z', 'publish time')
    equal(new Date(video.eventDate).toISOString(), '2024-05-01T00:00:00.000Z', 'event date')
    equal(Boolean(video.createdAt), true, 'added date')
    equal((await rows('emcees')).some((item) => 'video' in item), false, 'emcees have none')
    await db.query(`update public.battles set youtube_id = null, youtube_video_urls = '{}' where id = $1`, [battles[2]])
    equal('video' in (await rows('battles')).find((item) => item.handle === 'seo-low'), false, 'no video')
  })
}
