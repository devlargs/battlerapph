// The daily recount: the schedule logs a run and hands its id to the youtube
// function, which claims it once and saves the counts group by group.

export default async ({ db, as, check, rejects, equal, one, users }) => {
  const start = async () => (await one(`select public.start_youtube_recount() as id`)).id
  const claim = async (run) => (await one(`select public.claim_youtube_recount($1) as r`, [run])).r
  const save = async (rows) => (await one(`select public.save_youtube_recount($1::jsonb) as n`, [JSON.stringify(rows)])).n
  const url = (n) => `https://youtu.be/recount000${n}`

  await db.query('begin')
  try {
    await db.query(`
      insert into public.battles (id, name, type, youtube_video_urls, youtube_views, youtube_likes, youtube_stats_updated_at)
      select 'btl_recount_' || n, 'Recount Battle ' || n, 'ONE_VS_ONE',
        case when n < 3 then array['https://youtu.be/recount000' || n] else '{}' end, 100, 10, now() - interval '2 days'
      from generate_series(1, 3) n`)
    await db.query(`update public.battles set youtube_duration_seconds = 60, youtube_hd_thumbnail = true where id = 'btl_recount_1'`)

    await check('youtube recount: scheduled daily at 19:00 UTC', async () => {
      const job = await one(`select schedule, command from cron.job where jobname = 'youtube-recount'`)
      equal([job.schedule, job.command], ['0 19 * * *', 'select public.start_youtube_recount()'], 'job')
    })

    await check('youtube recount: clients cannot start, claim, save or read runs', async () => {
      await db.query('savepoint denied')
      for (const [role, user] of [['anon', null], ['authenticated', users.fan], ['authenticated', users.admin]]) {
        for (const sql of [
          `select public.start_youtube_recount()`,
          `select public.claim_youtube_recount(gen_random_uuid())`,
          `select public.save_youtube_recount('[]')`,
          `select * from public.youtube_recounts`,
        ]) {
          await as(role, user, async () => {
            await rejects(db.query(sql), 'permission denied')
            await db.query('rollback to savepoint denied')
          })
        }
      }
    })

    await check('youtube recount: a run is sent once, claimed once and expires', async () => {
      await db.query(`insert into public.youtube_recounts (started_at) values (now() - interval '31 days')`)
      const run = await start()
      equal((await one(`select count(*)::int as n from public.youtube_recounts`)).n, 1, 'runs kept')
      equal((await one(`select body from net.http_request_queue`)).body, { action: 'recount', run }, 'request')
      const battles = await as('service_role', null, () => claim(run))
      equal(
        battles.filter((battle) => battle.id.startsWith('btl_recount_')),
        [
          { id: 'btl_recount_1', videoUrl: url(1), checkThumbnail: false },
          { id: 'btl_recount_2', videoUrl: url(2), checkThumbnail: true },
        ],
        'battles with a video',
      )
      equal(await claim(run), null, 'second claim')
      equal(await claim('00000000-0000-4000-8000-000000000000'), null, 'unknown run')
      const old = await start()
      await db.query(`update public.youtube_recounts set started_at = now() - interval '11 minutes' where id = $1`, [old])
      equal(await claim(old), null, 'expired run')
    })

    await check('youtube recount: saves counts, keeps the edit date and skips a replaced video', async () => {
      const old = '2026-12-01T00:00:00.000Z'
      await db.query(`alter table public.battles disable trigger battles_audit`)
      await db.query(`update public.battles set updated_at = $1 where id = 'btl_recount_1'`, [old])
      await db.query(`alter table public.battles enable trigger battles_audit`)
      const row = { views: 500, likes: 50, publishedAt: null, durationSeconds: null, hdThumbnail: null }
      const saved = await as('service_role', null, () =>
        save([
          { ...row, id: 'btl_recount_1', videoUrl: url(1) },
          { ...row, id: 'btl_recount_2', videoUrl: url(9) },
        ]),
      )
      equal(saved, 1, 'saved')
      const first = await one(`select *, youtube_stats_updated_at = now() as fresh from public.battles where id = 'btl_recount_1'`)
      equal(
        [Number(first.youtube_views), Number(first.youtube_likes), first.fresh, first.youtube_duration_seconds, first.youtube_hd_thumbnail],
        [500, 50, true, 60, true],
        'first battle',
      )
      equal(new Date(first.updated_at).toISOString(), old, 'edit date')
      equal(Number((await one(`select youtube_views from public.battles where id = 'btl_recount_2'`)).youtube_views), 100, 'replaced video')
      equal((await one(`select count(*)::int as n from public.youtube_refresh_attempts where battle_id like 'btl_recount_%'`)).n, 0, 'visitor allowance')
    })
  } finally {
    await db.query('rollback')
  }
}
