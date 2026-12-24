// Visitors may refresh a battle's YouTube counts: claim_youtube_refresh()
// holds the limits, the attempts stay private, and a recount is not an edit.

export default async ({ db, as, check, rejects, equal, one, users }) => {
  const claim = async (slug, ip = '20.0.0.1', trusted = false) =>
    (await one(`select public.claim_youtube_refresh($1, $2, $3) as r`, [slug, ip, trusted])).r
  const clear = () => db.query(`delete from public.youtube_refresh_attempts`)
  const slug = (n) => `refresh-battle-${n}`
  const fill = (visitor, from, to, age) =>
    db.query(
      `insert into public.youtube_refresh_attempts (battle_id, visitor, attempted_at)
       select 'btl_refresh_' || n, $1, now() - $4::interval from generate_series($2::int, $3::int) n`,
      [visitor, from, to, age],
    )

  await db.query('begin')
  try {
    await db.query(`
      insert into public.battles (id, name, type, youtube_video_urls, youtube_views, youtube_likes, youtube_stats_updated_at)
      select 'btl_refresh_' || n, 'Refresh Battle ' || n, 'ONE_VS_ONE',
        array['https://www.youtube.com/watch?v=rf' || lpad(n::text, 9, '0')], 100, 10, now() - interval '2 days'
      from generate_series(1, 2005) n`)

    await check('youtube refresh: clients cannot claim or read attempts', async () => {
      await db.query('savepoint denied')
      for (const [role, user] of [['anon', null], ['authenticated', users.fan], ['authenticated', users.admin]]) {
        for (const sql of [
          `select public.claim_youtube_refresh('refresh-battle-1', '1.1.1.1', true)`,
          `select * from public.youtube_refresh_attempts`,
          `delete from public.youtube_refresh_attempts`,
        ]) {
          await as(role, user, async () => {
            await rejects(db.query(sql), 'permission denied')
            await db.query('rollback to savepoint denied')
          })
        }
      }
    })

    await check('youtube refresh: one claim per battle per 24 hours', async () => {
      const first = await as('service_role', null, () => claim(slug(1)))
      equal(first.status, 'claimed', 'first')
      const again = await claim(slug(1), '20.0.0.2', true)
      equal([again.status, again.views, again.likes], ['fresh', 100, 10], 'second caller')
      await db.query(`update public.youtube_refresh_attempts set attempted_at = now() - interval '25 hours'`)
      const later = await claim(slug(1))
      equal([later.status, later.id], ['claimed', 'btl_refresh_1'], 'a day later')
    })

    await check('youtube refresh: fresh counts, no video and unknown battles claim nothing', async () => {
      await clear()
      await db.query(`update public.battles set youtube_stats_updated_at = now() - interval '23 hours' where id = 'btl_refresh_2'`)
      await db.query(`update public.battles set youtube_video_urls = '{}' where id = 'btl_refresh_3'`)
      equal((await claim(slug(2))).status, 'fresh', 'counted 23 hours ago')
      equal((await claim(slug(3))).status, 'no_video', 'no video')
      equal((await claim('no-such-battle')).status, 'not_found', 'unknown')
      equal((await one(`select count(*)::int as n from public.youtube_refresh_attempts`)).n, 0, 'attempts')
    })

    await check('youtube refresh: thirty an hour per address', async () => {
      await clear()
      await fill('20.0.0.1', 10, 38, '30 minutes')
      equal((await claim(slug(50))).status, 'claimed', 'thirtieth')
      equal((await claim(slug(51))).status, 'limited', 'thirty-first')
      equal((await claim(slug(51), '20.0.0.9')).status, 'claimed', 'another address')
      equal((await claim(slug(52), '20.0.0.1', true)).status, 'claimed', 'secret key')
    })

    await check('youtube refresh: an IPv6 /64 counts as one, unreadable addresses share', async () => {
      await clear()
      for (let n = 1; n <= 30; n++) equal((await claim(slug(100 + n), `2001:db8:1:1::${n}`)).status, 'claimed', `v6 ${n}`)
      equal((await claim(slug(140), '2001:db8:1:1:ffff::1')).status, 'limited', 'same /64')
      equal((await claim(slug(140), '2001:db8:1:2::1')).status, 'claimed', 'next /64')
      await fill('unknown', 200, 229, '5 minutes')
      for (const ip of ['', 'nonsense', null]) equal((await claim(slug(240), ip)).status, 'limited', `address ${ip}`)
    })

    await check('youtube refresh: 2,000 a day in total, except for the secret key', async () => {
      await clear()
      await fill(null, 1, 2000, '5 hours')
      equal((await claim(slug(2001))).status, 'limited', 'visitor')
      equal((await claim(slug(2001), '', true)).status, 'claimed', 'secret key')
    })

    await check('youtube refresh: addresses are erased after an hour', async () => {
      await clear()
      await fill('20.0.0.7', 300, 300, '61 minutes')
      await claim(slug(301), '20.0.0.8')
      const { rows } = await db.query(`select visitor from public.youtube_refresh_attempts order by battle_id`)
      equal(rows.map((row) => row.visitor), [null, '20.0.0.8'], 'visitors')
    })

    await check('youtube refresh: a recount keeps the last-updated date, an edit does not', async () => {
      const old = '2026-12-01T00:00:00.000Z'
      await db.query(`alter table public.battles disable trigger battles_audit`)
      await db.query(`update public.battles set updated_at = $1 where id = 'btl_refresh_400'`, [old])
      await db.query(`alter table public.battles enable trigger battles_audit`)
      const date = async () =>
        new Date((await one(`select updated_at from public.battles where id = 'btl_refresh_400'`)).updated_at).toISOString()
      await db.query(
        `update public.battles set youtube_views = 200, youtube_likes = 20, youtube_stats_updated_at = now() where id = 'btl_refresh_400'`,
      )
      equal(await date(), old, 'recount')
      await db.query(`update public.battles set youtube_views = 300, promo = true where id = 'btl_refresh_400'`)
      if ((await date()) === old) throw new Error('an edit kept the old date')
    })
  } finally {
    await db.query('rollback')
  }
}
