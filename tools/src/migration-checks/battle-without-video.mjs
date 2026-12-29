// A battle can be saved before its video is released, but only on purpose.
export default async ({ as, check, equal, one, rejects, users: { admin } }) => {
  const searchIds = async (sort) =>
    (await one(`select public.web_search_battles($1, $2) as r`, ['NoVideo', sort])).r.hits.map((hit) => hit._id)
  const ids = {}
  const link = 'https://www.youtube.com/watch?v=novideoyet1'
  const save = (id, battle) =>
    one(`select * from public.save_battle($1, $2, $3, $4)`, [id, JSON.stringify(battle), [ids.a, ids.b], [ids.a]])
  const asAdmin = (run) => () => as('authenticated', admin, run)
  const base = { name: 'NoVideo One', type: 'ONE_VS_ONE', promo: false }

  await check('no video yet: a decided battle saves without a link', asAdmin(async () => {
    ids.a = (await one(`insert into public.emcees (alias) values ('NoVideoA') returning id`)).id
    ids.b = (await one(`insert into public.emcees (alias) values ('NoVideoB') returning id`)).id
    const saved = await save(null, { ...base, youtube_video_urls: [], no_video_yet: true })
    ids.battle = saved.id
    equal([saved.youtube_video_urls, saved.youtube_id], [[], null], 'no video')
    const records = await one(`select count(*)::int as n from public.battle_records where battle_id = $1`, [saved.id])
    equal(records.n, 2, 'counts toward both records')
  }))
  await check('no video yet: other edits keep it without a video', asAdmin(async () => {
    const saved = await save(ids.battle, { name: 'NoVideo Renamed' })
    equal([saved.name, saved.youtube_video_urls], ['NoVideo Renamed', []], 'renamed')
  }))
  await check('no video yet: the video can be added, then removed with its counts', asAdmin(async () => {
    const added = await save(ids.battle, { youtube_video_urls: [link], no_video_yet: false, youtube_views: 50, youtube_likes: 5, youtube_stats_updated_at: '2026-12-26T00:00:00Z' })
    equal([added.youtube_id, Number(added.youtube_views)], ['novideoyet1', 50], 'added')
    const removed = await save(ids.battle, { youtube_video_urls: [], no_video_yet: true })
    equal(
      [removed.youtube_id, Number(removed.youtube_views), Number(removed.youtube_likes), removed.youtube_stats_updated_at],
      [null, 0, 0, null],
      'removed',
    )
  }))
  await check('no video yet: a forgotten link still fails', asAdmin(async () => {
    await rejects(save(null, { ...base, name: 'NoVideo Forgotten', youtube_video_urls: [] }), 'battle_youtube_required')
    await rejects(save(ids.battle, { youtube_video_urls: [], no_video_yet: false }), 'battle_youtube_required')
  }))
  await check('no video yet: most recent leaves out battles without a video', asAdmin(async () => {
    const withVideo = await save(null, { ...base, name: 'NoVideo Watchable', youtube_video_urls: ['https://www.youtube.com/watch?v=novideoyet2'] })
    const recent = await searchIds('recent')
    equal([recent.includes(withVideo.id), recent.includes(ids.battle)], [true, false], 'recent')
    const viewed = await searchIds('highest_viewed')
    equal([viewed.includes(withVideo.id), viewed.includes(ids.battle)], [true, true], 'most viewed')
  }))
}
